// adapted from avuny/books packages/ui/src/blocks/settings/langauge-switcher.tsx @ 686e379: locale list and labels come in as props (registry data), not from books' @avuny/i18n package; the label prop is the trigger's accessible name and the menu uses radio items (owner review on hub #36)
import { buttonVariants } from "@avuny/hub-ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@avuny/hub-ui/components/dropdown-menu"

export type LanguageSwitcherProps<TLocale extends string = string> = {
  locale: TLocale
  updateLocale: (locale: TLocale) => void
  /** Registry data: the product's supported locales and their display labels. */
  locales: readonly TLocale[]
  localeLabels: Record<TLocale, string>
  /** Translated accessible name for the icon-only trigger (screen readers). */
  label: string
}

export default function LanguageSwitcher<TLocale extends string = string>({
  locale,
  updateLocale,
  locales,
  localeLabels,
  label,
}: LanguageSwitcherProps<TLocale>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({ size: "icon", variant: "outline" })}
        aria-label={label}
      >
        <div className="h-[1.2rem] w-[1.2rem]" lang={locale} aria-hidden="true">
          {localeLabels[locale] ?? locale}
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => updateLocale(value as TLocale)}
        >
          {locales.map((loc) => (
            <DropdownMenuRadioItem key={loc} lang={loc} value={loc}>
              {localeLabels[loc]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
