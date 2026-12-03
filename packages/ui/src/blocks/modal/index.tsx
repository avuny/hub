// copied from avuny/books packages/ui/src/blocks/modal/index.tsx @ 686e379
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
  contentClassName?: string
}

export function Modal({
  open,
  onOpenChange,
  trigger,
  children,
  contentClassName,
}: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className={cn(contentClassName)}>{children}</DialogContent>
    </Dialog>
  )
}
