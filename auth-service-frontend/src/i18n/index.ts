import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import { api } from "../api/axios";

export const DEFAULT_LANGUAGE = "ru";

let supportedLanguages: string[] = [DEFAULT_LANGUAGE];

export const getSupportedLanguages = () => supportedLanguages;

/**
 * Определяет язык для неавторизованного пользователя:
 * язык браузера, если он поддерживается, иначе язык по умолчанию.
 */
export const detectBrowserLanguage = (): string => {
  const lang = navigator.language?.slice(0, 2).toLowerCase();
  if (lang && supportedLanguages.includes(lang)) {
    return lang;
  }
  return DEFAULT_LANGUAGE;
};

/**
 * Централизованная инициализация i18n.
 * Список поддерживаемых языков и сами переводы загружаются с AuthService —
 * локальных копий переводов во frontend нет.
 * Возвращает промис: интерфейс нужно рендерить только после его завершения,
 * чтобы избежать мерцания ключей переводов.
 */
export async function initI18n(): Promise<void> {
  try {
    const { data } = await api.get<string[]>("/locales");
    if (Array.isArray(data) && data.length > 0) {
      supportedLanguages = data;
    }
  } catch (e) {
    console.error("Failed to load supported languages, fallback to default", e);
  }

  await i18n
    .use(HttpBackend)
    .use(initReactI18next)
    .init({
      lng: detectBrowserLanguage(),
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: supportedLanguages,
      nonExplicitSupportedLngs: true,
      ns: ["translation"],
      defaultNS: "translation",
      backend: {
        loadPath: "/api-auth/locales/{{lng}}",
      },
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: true,
      },
    });
}

export default i18n;
