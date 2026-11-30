import { prisma } from '../../lib/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { MAX_AGE, MIN_AGE } from './children.schemas.js';

/** Only birth year (+ month if a date was given) is stored — never the full date of birth. */
export function birthFields({ dateOfBirth, age }, now = new Date()) {
  if (dateOfBirth) {
    const [y, m, d] = dateOfBirth.split('-').map(Number);
    const dob = new Date(Date.UTC(y, m - 1, d));
    if (Number.isNaN(dob.getTime()) || dob > now) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'dateOfBirth', message: 'Date of birth must be in the past' }]);
    let years = now.getUTCFullYear() - y;
    if (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)) years -= 1;
    if (years < MIN_AGE || years > MAX_AGE) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'dateOfBirth', message: `Child must be between ${MIN_AGE} and ${MAX_AGE} years old` }]);
    }
    return { birthYear: y, birthMonth: m };
  }
  if (age !== undefined) return { birthYear: now.getUTCFullYear() - age, birthMonth: null };
  return {};
}

/** Age in whole years. Without a birth month, assumes the birthday has already passed this year. */
export function ageOf(child, now = new Date()) {
  let years = now.getUTCFullYear() - child.birthYear;
  if (child.birthMonth && now.getUTCMonth() + 1 < child.birthMonth) years -= 1;
  return years;
}

export const publicChild = (c) => ({
  id: c.id,
  nickname: c.nickname,
  age: ageOf(c),
  birthYear: c.birthYear,
  birthMonth: c.birthMonth,
  avatarKey: c.avatarKey,
  preferredLanguage: c.preferredLanguage,
  narrationMode: c.narrationMode,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

/** Loads a profile only if it belongs to this parent. Someone else's profile looks exactly like a missing one. */
async function ownedChild(parentId, id) {
  const child = await prisma.childProfile.findFirst({ where: { id, parentId } });
  if (!child) throw ApiError.notFound('Child profile not found');
  return child;
}

export async function listChildren(parentId) {
  const children = await prisma.childProfile.findMany({ where: { parentId }, orderBy: { createdAt: 'asc' } });
  return children.map(publicChild);
}

export const getChild = async (parentId, id) => publicChild(await ownedChild(parentId, id));

export async function createChild(parentId, input) {
  const count = await prisma.childProfile.count({ where: { parentId } });
  if (count >= env.MAX_CHILD_PROFILES) {
    throw new ApiError(409, 'PROFILE_LIMIT_REACHED', `You can create up to ${env.MAX_CHILD_PROFILES} child profiles`);
  }
  const child = await prisma.childProfile.create({
    data: {
      parentId,
      nickname: input.nickname,
      avatarKey: input.avatarKey,
      preferredLanguage: input.preferredLanguage,
      narrationMode: input.narrationMode,
      ...birthFields(input),
    },
  });
  return publicChild(child);
}

export async function updateChild(parentId, id, input) {
  await ownedChild(parentId, id);
  const { dateOfBirth, age, ...rest } = input;
  const child = await prisma.childProfile.update({ where: { id }, data: { ...rest, ...birthFields({ dateOfBirth, age }) } });
  return publicChild(child);
}

export async function deleteChild(parentId, id) {
  await ownedChild(parentId, id);
  await prisma.childProfile.delete({ where: { id } }); // sessions pointing at it are set to NULL by the FK
}

/** The active profile is remembered per signed-in device (session). */
export async function activateChild(parentId, sessionId, id) {
  const child = await ownedChild(parentId, id);
  await prisma.session.update({ where: { id: sessionId }, data: { activeChildProfileId: child.id } });
  return publicChild(child);
}

export async function getActiveChild(parentId, sessionId) {
  const session = await prisma.session.findUnique({ where: { id: sessionId }, include: { activeChild: true } });
  const child = session?.activeChild;
  return child && child.parentId === parentId ? publicChild(child) : null;
}

export async function clearActiveChild(sessionId) {
  await prisma.session.update({ where: { id: sessionId }, data: { activeChildProfileId: null } });
}
