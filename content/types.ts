import type { Locale } from '@/lib/i18n';

/** Valor traduzível: o compilador exige as duas línguas. */
export type Localized<T> = { readonly [L in Locale]: T };

/** Remove os níveis `Localized` de uma estrutura, deixando só os valores do idioma escolhido. */
export type Resolved<T> =
  T extends Localized<infer U>
    ? Resolved<U>
    : T extends readonly (infer E)[]
      ? Resolved<E>[]
      : T extends object
        ? { [K in keyof T]: Resolved<T[K]> }
        : T;

/** Período no formato YYYY-MM. */
export type YearMonth = `${number}-${number}`;

export function isLocalized(value: unknown): value is Localized<unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return keys.length === 2 && keys.includes('pt-BR') && keys.includes('en');
}

/** Resolve recursivamente todos os campos `Localized` para o idioma pedido. */
export function localize<T>(data: T, lang: Locale): Resolved<T> {
  if (isLocalized(data)) return localize(data[lang], lang) as Resolved<T>;
  if (Array.isArray(data)) return data.map((item) => localize(item, lang)) as Resolved<T>;
  if (data && typeof data === 'object') {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, localize(value, lang)]),
    ) as Resolved<T>;
  }
  return data as Resolved<T>;
}

/** Atalho para textos simples. */
export const l = (pt: string, en: string): Localized<string> => ({ 'pt-BR': pt, en });
