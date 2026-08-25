import { useLayoutEffect, useRef, useState } from 'react'
import { EditorCanvas } from '@/components/editor/canvas/EditorCanvas'
import { IPAD_FRAMES, wellSize } from '@/lib/preview/device-frames'
import type { DeviceFrame } from '@/types'

type FrameId = Exclude<DeviceFrame, 'none'>

export function IpadStage({ frame }: { frame: FrameId }) {
  const preset = IPAD_FRAMES[frame]
  const landscape = frame === 'ipad-landscape'
  const stageRef = useRef<HTMLDivElement>(null)
  const [well, setWell] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const layout = () => {
      const bezelX = landscape ? 44 : 36
      const bezelY = landscape ? 52 : 64
      const caption = 28
      const inset = 24
      const next = wellSize(
        Math.max(1, stage.clientWidth - inset - bezelX),
        Math.max(1, stage.clientHeight - inset - bezelY - caption),
        preset.width,
        preset.height,
      )
      setWell((prev) => (prev.width === next.width && prev.height === next.height ? prev : next))
    }

    const ro = new ResizeObserver(layout)
    ro.observe(stage)
    layout()
    return () => ro.disconnect()
  }, [landscape, preset.width, preset.height])

  return (
    <div ref={stageRef} className="flex min-h-0 min-w-0 flex-1 select-none overflow-hidden bg-[#161310]">
      <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden p-5">
        <div
          className="bg-[#2a2724] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
          style={{
            padding: landscape ? '18px 22px 22px' : '22px 18px 28px',
            borderRadius: landscape ? 36 : 40,
          }}
        >
          <div className="mb-2 flex justify-center">
            <div className="h-2 w-2 rounded-full bg-[#141210]" />
          </div>
          <div
            className="relative overflow-hidden rounded-[6px] bg-[#111]"
            style={{ width: well.width || 1, height: well.height || 1 }}
          >
            {well.width > 1 ? <EditorCanvas framed /> : null}
          </div>
          <div className="mt-3 flex justify-center">
            <div className="h-1 w-24 rounded-full bg-[#141210]/80" />
          </div>
        </div>
        <div className="mt-3 text-[11px] tracking-[0.06em] text-[#a79e94]">
          {preset.name} · {preset.width} × {preset.height} px
        </div>
      </div>
    </div>
  )
}
