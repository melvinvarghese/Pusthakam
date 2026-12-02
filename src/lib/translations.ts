export type TranslationValues = Readonly<Record<string, string | number>>;

function formatMessage(text: string, values: TranslationValues = {}) {
  return text.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : placeholder);
}

export function useTranslation() {
  return { t: formatMessage };
}
