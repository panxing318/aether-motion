import { useI18n } from '../i18n';

export function useLabels() {
  const { language } = useI18n();
  return (en: string, zh: string, ja: string, es: string) => ({ en, zh, ja, es })[language];
}
