export function slugify(value: string): string {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'untitled'
}

export function exportFileName(parts: Array<string | null | undefined>, ext: string): string {
  return `${parts.map((part) => slugify(part ?? 'x')).join('_')}.${ext.replace(/^\./, '')}`
}
