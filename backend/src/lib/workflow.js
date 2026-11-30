import { ApiError } from '../utils/ApiError.js';
import { PERMISSIONS as P } from '../modules/admin/permissions.js';

/*
 * Editorial workflow shared by profiles, facts, stories, quizzes and games.
 *
 *   DRAFT ──submit──▶ IN_REVIEW ──approve──▶ APPROVED ──publish──▶ PUBLISHED
 *     ▲                  │ reject                 │ reject              │ unpublish → APPROVED
 *     └──────────────────┴────────────────────────┘                     │
 *   any ──archive──▶ ARCHIVED ──restore──▶ DRAFT
 *
 * Only PUBLISHED content is ever shown to children.
 * Editing the content of anything past DRAFT sends it back to DRAFT (it must be reviewed again).
 */
export const WORKFLOW_ACTIONS = ['submit', 'approve', 'reject', 'publish', 'unpublish', 'archive', 'restore'];

const RULES = {
  submit: { from: ['DRAFT'], to: 'IN_REVIEW' },
  approve: { from: ['IN_REVIEW'], to: 'APPROVED' },
  reject: { from: ['IN_REVIEW', 'APPROVED'], to: 'DRAFT' },
  publish: { from: ['APPROVED'], to: 'PUBLISHED' },
  unpublish: { from: ['PUBLISHED'], to: 'APPROVED' },
  archive: { from: ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED'], to: 'ARCHIVED' },
  restore: { from: ['ARCHIVED'], to: 'DRAFT' },
};

/** Permission needed per action. `kind` lets stories use story permissions. */
export function permissionFor(action, kind = 'content') {
  const write = { story: P.STORIES_WRITE, education: P.EDUCATION_MANAGE }[kind] ?? P.CONTENT_WRITE;
  const publish = kind === 'story' ? P.STORIES_PUBLISH : P.CONTENT_PUBLISH;
  return { submit: write, restore: write, approve: P.REVIEW_CULTURAL, reject: P.REVIEW_CULTURAL, publish, unpublish: publish, archive: publish }[action];
}

/**
 * Validates a transition and returns the Prisma `data` to apply.
 * @param record   current row (status, createdById, submittedById)
 * @param admin    req.admin
 * @param validate optional () => string[] of problems that block submit/approve/publish
 */
export function transition(record, action, admin, { notes, kind = 'content', validate } = {}) {
  const rule = RULES[action];
  if (!rule) throw ApiError.badRequest(`Unknown action "${action}"`);
  const needed = permissionFor(action, kind);
  if (!admin.permissions.includes(needed)) throw ApiError.forbidden(`You need the ${needed} permission to ${action}`);
  if (!rule.from.includes(record.status)) {
    throw new ApiError(409, 'INVALID_STATUS', `Cannot ${action} content that is ${record.status.replace('_', ' ').toLowerCase()}`);
  }
  if (action === 'approve' && admin.role !== 'SUPER_ADMIN' && [record.createdById, record.submittedById].includes(admin.id)) {
    throw new ApiError(403, 'SELF_REVIEW', 'You cannot approve content you wrote or submitted');
  }
  if (action === 'reject' && !notes?.trim()) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'notes', message: 'Explain what needs to change' }]);
  }
  if (['submit', 'approve', 'publish'].includes(action) && validate) {
    const problems = validate();
    if (problems.length) throw new ApiError(422, 'CONTENT_INCOMPLETE', 'This content is not complete yet', problems.map((message) => ({ field: '(content)', message })));
  }

  const now = new Date();
  const data = { status: rule.to };
  if (action === 'submit') Object.assign(data, { submittedById: admin.id, submittedAt: now, reviewNotes: null });
  if (action === 'approve') Object.assign(data, { reviewedById: admin.id, reviewedAt: now, reviewNotes: notes ?? null });
  if (action === 'reject') Object.assign(data, { reviewedById: admin.id, reviewedAt: now, reviewNotes: notes, publishedAt: null, publishedById: null });
  if (action === 'publish') Object.assign(data, { publishedById: admin.id, publishedAt: now });
  if (action === 'unpublish' || action === 'archive') Object.assign(data, { publishedAt: null, publishedById: null });
  return data;
}

/** Data to apply when an editor changes the content of reviewed/published material. */
export const backToDraftIfReviewed = (status) =>
  ['IN_REVIEW', 'APPROVED', 'PUBLISHED'].includes(status)
    ? { status: 'DRAFT', publishedAt: null, publishedById: null, reviewedAt: null, reviewedById: null }
    : {};

export const reviewFields = (r) => ({
  status: r.status,
  submittedAt: r.submittedAt,
  submittedById: r.submittedById,
  reviewedAt: r.reviewedAt,
  reviewedById: r.reviewedById,
  reviewNotes: r.reviewNotes,
  publishedAt: r.publishedAt,
  createdById: r.createdById,
  updatedAt: r.updatedAt,
});
