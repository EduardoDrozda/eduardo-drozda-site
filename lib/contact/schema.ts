import * as z from 'zod/mini';

import { CONTACT_LIMITS, type ContactErrors, type ContactField, type ContactInput } from './fields';

export { CONTACT_FIELDS, CONTACT_LIMITS, readContactInput } from './fields';
export type { ContactErrors, ContactField, ContactInput } from './fields';

const singleLine = (value: string) => !/[\r\n]/.test(value);

/** Mensagens de erro no idioma da página (vêm de `getUi(lang).sections.contact.form.errors`). */
export interface ContactErrorMessages {
  nameLength: string;
  emailInvalid: string;
  subjectLength: string;
  messageLength: string;
  lineBreak: string;
}

/**
 * Esquema compartilhado: o cliente usa para feedback imediato, o servidor como autoridade.
 * Não importa o conteúdo do site para não inflar o bundle do cliente.
 */
export function contactSchema(e: ContactErrorMessages) {
  return z.object({
    name: z.string().check(
      z.minLength(CONTACT_LIMITS.name.min, e.nameLength),
      z.maxLength(CONTACT_LIMITS.name.max, e.nameLength),
      z.refine(singleLine, e.lineBreak),
    ),
    email: z.email(e.emailInvalid).check(z.maxLength(254, e.emailInvalid)),
    subject: z.string().check(z.maxLength(CONTACT_LIMITS.subject.max, e.subjectLength), z.refine(singleLine, e.lineBreak)),
    message: z.string().check(
      z.minLength(CONTACT_LIMITS.message.min, e.messageLength),
      z.maxLength(CONTACT_LIMITS.message.max, e.messageLength),
    ),
  });
}

export type ContactValidation = { ok: true; data: ContactInput } | { ok: false; errors: ContactErrors };

export function validateContact(input: ContactInput, messages: ContactErrorMessages): ContactValidation {
  const result = contactSchema(messages).safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  const errors: ContactErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactField;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}
