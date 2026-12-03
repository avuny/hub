// adapted from avuny/books packages/ui/src/blocks/settings/langauge-switcher.tsx @ 686e379: locale list and labels come in as props (registry data), not from books' @avuny/i18n package
import { buttonVariants } from "@avuny/hub-ui/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@avuny/hub-ui/components/dropdown-menu"

export type LanguageSwitcherProps<TLocale extends string = string> = {
  locale: TLocale
  updateLocale: (locale: TLocale) => void
  /** Registry data: the product's supported locales and their display labels. */
  locales: readonly TLocale[]
  localeLabels: Record<TLocale, string>
  /** Translated text for screen readers. */
  label?: string | null
}

export default function LanguageSwitcher<TLocale extends string = string>({
  locale,
  updateLocale,
  locales,
  localeLabels,
}: LanguageSwitcherProps<TLocale>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({ size: "icon", variant: "outline" })}
      >
        <div className="h-[1.2rem] w-[1.2rem]" lang={locale}>
          {localeLabels[locale] ?? locale}
        </div>
        <span className="sr-only">
          {localeLabels[locale] ?? locale}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {locales.map((loc) => (
          <DropdownMenuCheckboxItem
            key={loc}
            lang={loc}
            checked={locale === loc}
            onCheckedChange={() => updateLocale(loc)}
          >
            {localeLabels[loc]}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
