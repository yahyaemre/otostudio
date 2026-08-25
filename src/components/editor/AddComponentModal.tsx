import { Modal } from '@/components/ui/modal'
import { UiButton } from '@/components/ui/button'
import { createObject } from '@/lib/components/factory'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { ComponentType } from '@/types'
import { useEditorStore } from '@/store/editor-store'

const TYPES: { id: ComponentType; label: string }[] = [
  { id: 'button', label: 'Button' },
  { id: 'label', label: 'Label' },
  { id: 'icon-button', label: 'Icon Button' },
  { id: 'toggle', label: 'Toggle' },
  { id: 'slider', label: 'Slider' },
  { id: 'status', label: 'Status' },
  { id: 'value', label: 'Value' },
  { id: 'image', label: 'Image' },
  { id: 'divider', label: 'Divider' },
  { id: 'card', label: 'Card' },
]

export function AddComponentModal() {
  const open = useUiStore((s) => s.addComponentOpen)
  const setOpen = useUiStore((s) => s.setAddComponentOpen)
  const project = useProjectStore((s) => s.project)
  const addObject = useProjectStore((s) => s.addObject)
  if (!open || !project) return null
  return (
    <Modal title="Add Component" onClose={() => setOpen(false)}>
      <div className="grid grid-cols-2 gap-2">
        {TYPES.map((type) => (
          <UiButton
            key={type.id}
            className="h-12"
            onClick={() => {
              const obj = createObject(type.id, project.tokens, {
                x: project.canvasWidth / 2 - 80,
                y: project.canvasHeight / 2 - 26,
              })
              addObject(obj)
              useEditorStore.getState().setSelectedIds([obj.id])
              setOpen(false)
            }}
          >
            {type.label}
          </UiButton>
        ))}
      </div>
    </Modal>
  )
}
