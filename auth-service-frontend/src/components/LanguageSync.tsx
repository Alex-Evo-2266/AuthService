import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "alex-evo-sh-auth";
import { useSettingsAPI } from "../api/settings";
import { detectBrowserLanguage } from "../i18n";

/**
 * Синхронизирует язык интерфейса с настройками пользователя.
 * Для авторизованного пользователя источником истины является
 * настройка `language` в AuthService; для гостя — язык браузера.
 */
export function LanguageSync() {
  const { user, loading } = useAuth();
  const { i18n } = useTranslation();
  const { getSetting } = useSettingsAPI();
  const lastUserId = useRef<string | null>(null);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      lastUserId.current = null;
      const lang = detectBrowserLanguage();
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang);
      }
      return;
    }

    if (lastUserId.current === user.userId) return;
    lastUserId.current = user.userId;

    getSetting("language")
      .then(({ data }) => {
        if (data.value && i18n.language !== data.value) {
          i18n.changeLanguage(data.value);
        }
      })
      .catch(() => {
        // если настройки недоступны — остаётся язык браузера/по умолчанию
      });
  }, [user, loading]);

  return null;
}
