/** Copies API field errors ({ field, message }[]) onto react-hook-form fields. Returns true if any were applied. */
export function applyServerFieldErrors(apiError, setError, fields) {
  let applied = false;
  for (const d of apiError?.details || []) {
    if (fields.includes(d.field)) {
      setError(d.field, { type: 'server', message: d.message });
      applied = true;
    }
  }
  return applied;
}
