// adapted from avuny/books packages/ui/src/blocks/app-sidebar/sidebar-search-trigger.tsx @ f33158b8: no hard-coded English: placeholder is required (Hub i18n rule)
"use client"

import { Kbd } from "@avuny/hub-ui/components/kbd"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@avuny/hub-ui/components/sidebar"

import { SearchIcon } from "./icons.js"

export type SidebarSearchTriggerProps = {
  /** Open your command palette here. The block never owns the palette. */
  onOpen: () => void
  /** Visible label and tooltip. Pass a localized string. */
  placeholder: string
  /** Display-only hint. Bind the real shortcut in your palette. */
  shortcut?: string
}

export function SidebarSearchTrigger({
  onOpen,
  placeholder,
  shortcut = "⌘K",
}: SidebarSearchTriggerProps) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          variant="outline"
          tooltip={placeholder}
          onClick={onOpen}
          className="text-muted-foreground"
        >
          <SearchIcon />
          <span className="truncate">{placeholder}</span>
          <Kbd dir="ltr" className="ms-auto">
            {shortcut}
          </Kbd>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
