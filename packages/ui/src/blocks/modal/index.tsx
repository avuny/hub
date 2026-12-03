// adapted from avuny/books packages/ui/src/blocks/modal/index.tsx @ 686e379: required closeLabel prop for the localized close control (owner review on hub #34)
"use client"

import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@avuny/hub-ui/components/dialog"
import { cn } from "@avuny/hub-ui/lib/utils"
import { ReactElement, ReactNode } from "react"

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: ReactElement
  children: ReactNode
  /** Localized accessible name for the close control. */
  closeLabel: string
  contentClassName?: string
}

export function Modal({
  open,
  onOpenChange,
  trigger,
  children,
  closeLabel,
  contentClassName,
}: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent closeLabel={closeLabel} className={cn(contentClassName)}>
        {children}
      </DialogContent>
    </Dialog>
  )
}
