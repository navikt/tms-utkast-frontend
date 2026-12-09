import type { Language } from "@src/shared/language/language";

interface LanguageUrl {
  locale: Language;
  url: string;
  handleInApp: false;
}

export const getLanguageUrls = (minSideUrl: string, stagingOrigin?: string): LanguageUrl[] => {
  const prefix = stagingOrigin ? `${stagingOrigin}/minside/` : minSideUrl;
  const locales: Language[] = ["nb", "en", "nn"];
  return locales.map((locale) => ({ locale, url: `${prefix}utkast/${locale}`, handleInApp: false }));
};
