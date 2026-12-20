// Format a value so that parseEnv() reads it back unchanged.
// Plain values are written as-is; anything with whitespace, quotes, '#',
// backslashes or newlines is double-quoted with escapes.

export function formatValue(value) {
  if (value === undefined || value === '') return '';
  if (!/[\s#"'\\]/.test(value)) return value;
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n');
  return `"${escaped}"`;
}
