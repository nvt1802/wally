import i18next, { use as i18nUse, init as i18nInit } from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import vi from "../locales/vi.json";
import en from "../locales/en.json";

const resources = {
  vi: { translation: vi },
  en: { translation: en },
};

// Lấy ngôn ngữ hệ thống
const systemLanguage = Localization.getLocales()[0]?.languageCode || "vi";

i18nUse(initReactI18next);

i18nInit({
  resources,
  lng: systemLanguage,
  fallbackLng: "vi",
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: "v4",
});

export default i18next;
