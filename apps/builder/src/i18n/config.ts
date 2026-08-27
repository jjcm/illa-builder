import i18n, { BackendModule, ReadCallback } from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"
import enUS from "./locale/en-US.json"

// Only the default locale ships with the entry bundle. Every other catalog is
// code-split and fetched on demand, so one language does not cost twenty
// downloads on the boot path.
const LOCALE_LOADERS: Record<string, () => Promise<{ default: object }>> = {
  "zh-CN": () => import("./locale/zh-CN.json"),
  "ja-JP": () => import("./locale/ja-JP.json"),
  "ko-KR": () => import("./locale/ko-KR.json"),
  "cs-CZ": () => import("./locale/cs-CZ.json"),
  "da-DK": () => import("./locale/da-DK.json"),
  "de-DE": () => import("./locale/de-DE.json"),
  "el-GR": () => import("./locale/el-GR.json"),
  "es-ES": () => import("./locale/es-ES.json"),
  "fi-FI": () => import("./locale/fi-FI.json"),
  "fr-FR": () => import("./locale/fr-FR.json"),
  "it-IT": () => import("./locale/it-IT.json"),
  "nl-NL": () => import("./locale/nl-NL.json"),
  "no-NO": () => import("./locale/no-NO.json"),
  "pl-PL": () => import("./locale/pl-PL.json"),
  "pt-PT": () => import("./locale/pt-PT.json"),
  "ru-RU": () => import("./locale/ru-RU.json"),
  "ro-RO": () => import("./locale/ro-RO.json"),
  "sv-SE": () => import("./locale/sv-SE.json"),
  "uk-UA": () => import("./locale/uk-UA.json"),
}

export const resources = {
  "en-US": {
    translation: enUS,
  },
} as const

export const languageKeys = ["en-US", ...Object.keys(LOCALE_LOADERS)]

export const formatLanguage = (code: string) => {
  if (code) {
    if (languageKeys.includes(code)) {
      return code
    }
    const mainLanguage = code.slice(0, 2)
    for (let i = 0; i < languageKeys.length; i++) {
      if (languageKeys[i].slice(0, 2) === mainLanguage) {
        return languageKeys[i]
      }
    }
  }
  return "en-US"
}

const lazyLocaleBackend: BackendModule = {
  type: "backend",
  init: () => {},
  read: (language: string, _namespace: string, callback: ReadCallback) => {
    const loader = LOCALE_LOADERS[language]
    if (!loader) {
      callback(null, enUS)
      return
    }
    loader()
      .then((module) => callback(null, module.default))
      .catch((error) => callback(error, null))
  },
}

i18n
  .use(LanguageDetector)
  .use(lazyLocaleBackend)
  .use(initReactI18next)
  .init({
    fallbackLng: (code) => {
      const language = formatLanguage(code)
      return [language, "en-US"]
    },
    debug: false,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    // en-US is bundled; other catalogs come from the lazy backend.
    partialBundledLanguages: true,
    resources,
    returnNull: false,
    detection: {},
    react: {
      // Never suspend on catalog loads: render with the bundled fallback and
      // re-render when the requested catalog arrives.
      useSuspense: false,
    },
  })

export const LANG_OPTIONS = languageKeys.map((key) => {
  return {
    label: i18n.t(`language.${key}`),
    value: key,
  }
})

export default i18n
