/** Campos e limites do formulário de contato (sem dependências: seguro para o bundle do cliente). */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  subject: { max: 120 },
  message: { min: 10, max: 5000 },
} as const;

export const CONTACT_FIELDS = ['name', 'email', 'subject', 'message'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactInput = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

/** Lê os campos do formulário como texto aparado (campos ausentes viram string vazia). */
export function readContactInput(data: FormData): ContactInput {
  const get = (key: ContactField) => {
    const value = data.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };
  return { name: get('name'), email: get('email'), subject: get('subject'), message: get('message') };
}
