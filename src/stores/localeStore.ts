import { create } from 'zustand';
import { TRANSLATIONS, Locale } from '@/lib/i18n/translate';

interface LocaleStoreState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: <S extends keyof typeof TRANSLATIONS.en, K extends keyof typeof TRANSLATIONS.en[S]>(
    section: S,
    key: K
  ) => string;
}

export const useLocaleStore = create<LocaleStoreState>((set, get) => ({
  locale: 'en',

  setLocale: (locale) => set({ locale }),

  toggleLocale: () =>
    set((state) => ({
      locale: state.locale === 'en' ? 'hi' : 'en',
    })),

  // Translator utility to fetch localized keys
  t: (section, key) => {
    const activeLocale = get().locale;
    const sectionDict = TRANSLATIONS[activeLocale][section] as any;
    return sectionDict?.[key] || TRANSLATIONS.en[section]?.[key] || '';
  },
}));
