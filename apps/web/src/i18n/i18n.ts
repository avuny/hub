import type { Locale } from "@avuny/hub-contracts"

export const isRtl = (locale: Locale) => locale === "ar"

/** Sets lang and dir on <html>. Arabic and RTL work from day one (.agents/rules/50-i18n-rtl-a11y.md). */
export function applyLocale(locale: Locale, doc: Document = document) {
  doc.documentElement.lang = locale
  doc.documentElement.dir = isRtl(locale) ? "rtl" : "ltr"
}

export const messages = {
  en: { appName: "Hub", welcome: "Welcome", language: "Language" },
  ar: { appName: "هب", welcome: "مرحبًا", language: "اللغة" },
} as const satisfies Record<Locale, Record<string, string>>

export type MessageKey = keyof (typeof messages)["en"]
export const t = (locale: Locale, key: MessageKey) => messages[locale][key]
