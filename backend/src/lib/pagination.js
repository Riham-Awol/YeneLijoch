import { z } from 'zod';

export const paginationFields = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};

/** Runs findMany + count together and returns a standard page object. */
export async function paginate(prisma, model, { where, orderBy, include, select, page = 1, pageSize = 20 }) {
  const [items, total] = await prisma.$transaction([
    prisma[model].findMany({ where, orderBy, include, select, skip: (page - 1) * pageSize, take: pageSize }),
    prisma[model].count({ where }),
  ]);
  return { items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export const boolParam = z
  .enum(['true', 'false', '1', '0'])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === 'true' || v === '1'));
