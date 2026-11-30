import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toApiError } from '../services/apiClient.js';

/** Requires at least one language to have `field` filled. */
export const atLeastOneLanguage = (field, label) =>
  z.record(z.string(), z.any()).refine((t) => ['en', 'am', 'om'].some((l) => (t?.[l]?.[field] || '').trim()), { message: `Enter the ${label} in at least one language` });

export const optionalSlug = z
  .string()
  .trim()
  .refine((v) => v === '' || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), 'Lowercase letters, numbers and hyphens only');

/**
 * Wraps react-hook-form + zod and maps API errors (including `translations.en.name` paths) onto fields.
 */
export function useEntityForm({ schema, defaultValues, onSubmit, toBody }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const [formError, setFormError] = useState(null);
  const submit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await onSubmit(toBody(values));
    } catch (e) {
      const err = toApiError(e);
      let mapped = false;
      for (const d of err.details || []) {
        if (d.field && d.field !== '(root)' && d.field !== '(content)') {
          form.setError(d.field, { type: 'server', message: d.message });
          mapped = true;
        }
      }
      setFormError(mapped ? 'Please fix the highlighted fields.' : err.message);
    }
  });
  return { ...form, submit, formError };
}

export const numOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
export const strOrNull = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

export const sourcesToBody = (rows) => (rows || []).filter((r) => r.sourceId).map((r) => ({ sourceId: r.sourceId, citation: r.citation?.trim() || null }));
