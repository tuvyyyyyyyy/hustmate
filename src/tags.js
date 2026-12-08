export const parseTags = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Comma-separated tags are also supported by older profiles.
  }
  return value.split(',').map((item) => item.trim()).filter(Boolean);
};
