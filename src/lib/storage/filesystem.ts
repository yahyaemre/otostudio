import { parseProject, projectToJson } from '@/lib/storage/db'
import type { Project } from '@/types'
import { downloadBlob } from '@/utils/download'
import { slugify } from '@/utils/slug'

export async function exportProjectFile(project: Project): Promise<void> {
  const blob = new Blob([projectToJson(project)], { type: 'application/json' })
  downloadBlob(blob, `${slugify(project.name)}.otostudio.json`)
}

export async function importProjectFile(file: File): Promise<Project> {
  const text = await file.text()
  return parseProject(text)
}

export async function pickAndImportProject(): Promise<Project | null> {
  const picker = window.showOpenFilePicker
  if (picker) {
    try {
      const [handle] = await picker({
        types: [
          {
            description: 'Otostudio project',
            accept: { 'application/json': ['.json', '.otostudio', '.otostudio.json'] },
          },
        ],
        multiple: false,
      })
      const file = await handle.getFile()
      return importProjectFile(file)
    } catch {
      return null
    }
  }
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,.otostudio,.otostudio.json,application/json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        resolve(null)
        return
      }
      resolve(await importProjectFile(file))
    }
    input.click()
  })
}

export async function saveProjectToFolder(project: Project): Promise<boolean> {
  const picker = window.showDirectoryPicker
  if (!picker) return false
  try {
    const dir = await picker()
    const handle = await dir.getFileHandle(`${slugify(project.name)}.otostudio.json`, { create: true })
    const writable = await handle.createWritable()
    await writable.write(projectToJson(project))
    await writable.close()
    return true
  } catch {
    return false
  }
}
