export function slugify(value: string): string {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'untitled'
}

/** Unique file stem so ZIP entries are not overwritten. */
export function uniqueSlug(value: string, used: Set<string>): string {
  const base = slugify(value)
  if (!used.has(base)) {
    used.add(base)
    return base
  }
  let n = 2
  let next = `${base}-${n}`
  while (used.has(next)) {
    n += 1
    next = `${base}-${n}`
  }
  used.add(next)
  return next
}

export function exportFileName(parts: Array<string | null | undefined>, ext: string): string {
  return `${parts.map((part) => slugify(part ?? 'x')).join('_')}.${ext.replace(/^\./, '')}`
}
