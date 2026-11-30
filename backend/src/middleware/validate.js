import { ApiError } from '../utils/ApiError.js';

const formatIssues = (issues) => issues.map((i) => ({ field: i.path.join('.') || '(root)', message: i.message }));

/**
 * Validates req.body / req.query / req.params with Zod schemas.
 * Parsed (coerced, stripped) values are placed on req.valid.{body,query,params}
 * and req.body is replaced with the parsed body.
 */
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part] ?? {});
    if (!result.success) {
      return next(new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', formatIssues(result.error.issues)));
    }
    req.valid[part] = result.data;
  }
  if (req.valid.body) req.body = req.valid.body;
  next();
};
