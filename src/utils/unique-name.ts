/** Next free name: Mute, Mute 2, Mute 3, … */
export function uniqueCopyName(desired: string, takenLower: Set<string>): string {
  const name = desired.trim() || 'Component'
  if (!takenLower.has(name.toLowerCase())) return name
  const stem = name.replace(/\s+\d+$/, '').trim() || name
  let n = 2
  let next = `${stem} ${n}`
  while (takenLower.has(next.toLowerCase())) {
    n += 1
    next = `${stem} ${n}`
  }
  return next
}

export function uniquifyAllNames<T extends { name: string }>(objects: T[]): T[] {
  const taken = new Set<string>()
  return objects.map((obj) => {
    const name = uniqueCopyName(obj.name, taken)
    taken.add(name.toLowerCase())
    return name === obj.name ? obj : { ...obj, name }
  })
}
