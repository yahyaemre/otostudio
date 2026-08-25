import { useMemo, useState } from 'react'
import { DEVICE_PROFILES } from '@/data/device-profiles'
import { SCREEN_PRESETS } from '@/data/screen-presets'
import { UiButton } from '@/components/ui/button'
import { Field, SelectInput, TextInput } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import type { ThemeMode } from '@/types'

export function NewProjectModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (input: {
    name: string
    width: number
    height: number
    profileId: string
    theme: ThemeMode
  }) => void
}) {
  const [step, setStep] = useState(1)
  const [name, setName] = useState('ATEN Control Panel')
  const [presetId, setPresetId] = useState('touch-panel')
  const [width, setWidth] = useState(1280)
  const [height, setHeight] = useState(800)
  const [profileId, setProfileId] = useState('conference-room')
  const [theme, setTheme] = useState<ThemeMode>('dark')

  const preset = useMemo(() => SCREEN_PRESETS.find((item) => item.id === presetId), [presetId])

  return (
    <Modal
      title="New Project"
      onClose={onClose}
      footer={
        <>
          {step > 1 ? (
            <UiButton onClick={() => setStep((s) => s - 1)}>Back</UiButton>
          ) : (
            <UiButton onClick={onClose}>Cancel</UiButton>
          )}
          {step < 4 ? (
            <UiButton variant="primary" onClick={() => setStep((s) => s + 1)}>
              Continue
            </UiButton>
          ) : (
            <UiButton
              variant="primary"
              onClick={() => onCreate({ name, width, height, profileId, theme })}
            >
              Create Project
            </UiButton>
          )}
        </>
      }
    >
      <div className="mb-4 flex gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-faint">
        {['Name', 'Canvas', 'Profile', 'Theme'].map((label, i) => (
          <span key={label} className={i + 1 === step ? 'text-accent' : i + 1 < step ? 'text-ink' : ''}>
            {i + 1}. {label}
          </span>
        ))}
      </div>
      {step === 1 && (
        <Field label="Project name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </Field>
      )}
      {step === 2 && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Preset" className="col-span-2">
            <SelectInput
              value={presetId}
              onChange={(e) => {
                const id = e.target.value
                setPresetId(id)
                const next = SCREEN_PRESETS.find((item) => item.id === id)
                if (next && id !== 'custom') {
                  setWidth(next.width)
                  setHeight(next.height)
                }
              }}
            >
              {SCREEN_PRESETS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.id !== 'custom' ? ` (${item.width}×${item.height})` : ''}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Width">
            <TextInput
              type="number"
              value={width}
              onChange={(e) => {
                setWidth(Number(e.target.value))
                setPresetId('custom')
              }}
            />
          </Field>
          <Field label="Height">
            <TextInput
              type="number"
              value={height}
              onChange={(e) => {
                setHeight(Number(e.target.value))
                setPresetId('custom')
              }}
            />
          </Field>
          {preset && preset.id !== 'custom' ? (
            <p className="col-span-2 text-[12px] text-muted">
              {preset.name} is a typical ATEN / tablet control surface.
            </p>
          ) : null}
        </div>
      )}
      {step === 3 && (
        <div className="grid max-h-[320px] grid-cols-2 gap-2 overflow-auto ot-scroll">
          {DEVICE_PROFILES.map((profile) => (
            <button
              key={profile.id}
              onClick={() => setProfileId(profile.id)}
              className={`rounded-[12px] border px-3 py-3 text-left ${
                profileId === profile.id ? 'border-accent bg-peach' : 'border-line bg-cream hover:bg-white'
              }`}
            >
              <div className="text-[13px] font-semibold">{profile.name}</div>
              <div className="mt-1 text-[11.5px] leading-4 text-muted">{profile.description}</div>
            </button>
          ))}
        </div>
      )}
      {step === 4 && (
        <div className="flex gap-2">
          {(['light', 'dark'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setTheme(mode)}
              className={`flex-1 rounded-[12px] border px-3 py-5 ${
                theme === mode ? 'border-accent bg-peach' : 'border-line hover:bg-white'
              }`}
            >
              <div className="text-[13px] font-semibold capitalize">{mode} panel</div>
              <div className="mt-1 text-[12px] text-muted">{mode === 'dark' ? 'Charcoal control surface' : 'Warm light surface'}</div>
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}
