"use client"

import * as Popover from "@radix-ui/react-popover"
import { Info, X } from "lucide-react"

interface SpecialDayPopoverProps {
  label: string
  closeLabel?: string
  triggerLabel?: string
}

export function SpecialDayPopover({
  label,
  closeLabel = "Bezárás",
  triggerLabel = "Speciális nap",
}: SpecialDayPopoverProps) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button type="button" className="special-day-trigger" aria-label={triggerLabel}>
          <Info size={14} strokeWidth={2.25} aria-hidden="true" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content className="special-day-panel" sideOffset={8} collisionPadding={8}>
          <span className="special-day-panel-text">{label}</span>
          <Popover.Close className="special-day-close" aria-label={closeLabel}>
            <X size={13} aria-hidden="true" />
          </Popover.Close>
          <Popover.Arrow className="special-day-arrow" width={10} height={5} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
