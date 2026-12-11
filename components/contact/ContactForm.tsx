'use client';

import { ArrowRight, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { useActionState, useEffect, useRef, useState, type FormEvent } from 'react';
import { refreshContactToken, sendContact } from '@/app/[lang]/_actions/contact';
import { Button } from '@/components/ui/Button';
import { FieldError, Input, Label, Textarea } from '@/components/ui/Field';
import type { getUi } from '@/content';
import { trackEvent } from '@/lib/analytics';
import { CONTACT_FIELDS, CONTACT_LIMITS, readContactInput, type ContactErrors, type ContactField } from '@/lib/contact/fields';
import { initialContactState } from '@/lib/contact/state';
import type { Locale } from '@/lib/i18n';

export type ContactFormStrings = ReturnType<typeof getUi>['sections']['contact']['form'];

interface Props {
  lang: Locale;
  /** Token `renderedAt` emitido pelo servidor (renovado no primeiro foco). */
  token: string;
  /** URL pública da página, usada pelo envio sem JavaScript. */
  permalink: string;
  email: string;
  t: ContactFormStrings;
}

const fieldId = (field: ContactField) => `contact-${field}`;

/**
 * Validação do cliente (zod) baixada só no primeiro foco no formulário, fora do carregamento
 * inicial da home. Se o envio acontecer antes, o servidor valida (ele é a autoridade).
 */
type Validator = typeof import('@/lib/contact/schema').validateContact;
let validator: Validator | null = null;
const loadValidator = () => {
  if (!validator) void import('@/lib/contact/schema').then((m) => (validator = m.validateContact));
};
const errorId = (field: ContactField) => `contact-${field}-error`;

/**
 * Formulário de contato com melhoria progressiva: sem JavaScript é um <form> comum (validação nativa
 * do navegador e resposta da página inteira); com JavaScript ganha validação com mensagens próprias,
 * estados anunciados e foco gerenciado.
 */
export function ContactForm({ lang, token: initialToken, permalink, email, t }: Props) {
  const [state, formAction, pending] = useActionState(sendContact, initialContactState, permalink);
  const [clientErrors, setClientErrors] = useState<ContactErrors | null>(null);
  const [token, setToken] = useState(initialToken);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const tokenRequested = useRef(false);

  const errors: ContactErrors = clientErrors ?? (state.status === 'invalid' ? (state.errors ?? {}) : {});
  const values = state.status === 'success' ? undefined : state.values;

  // Com JS, as mensagens próprias substituem os balões nativos de validação.
  useEffect(() => {
    formRef.current?.setAttribute('novalidate', '');
  }, []);

  // Reação a cada resposta do servidor: foco, anúncio e evento de conversão (sem dados do formulário).
  useEffect(() => {
    if (state.status === 'idle') return;
    if (state.status === 'invalid') {
      const first = CONTACT_FIELDS.find((f) => state.errors?.[f]);
      if (first) document.getElementById(fieldId(first))?.focus();
      return;
    }
    statusRef.current?.focus();
    if (state.status === 'success') trackEvent('contact_success');
  }, [state]);

  const focusFirstInvalid = (found: ContactErrors) => {
    const first = CONTACT_FIELDS.find((f) => found[f]);
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!validator) return; // ainda não carregou: o servidor valida
    const result = validator(readContactInput(new FormData(event.currentTarget)), t.errors);
    if (result.ok) {
      setClientErrors(null);
      return;
    }
    event.preventDefault();
    setClientErrors(result.errors);
    focusFirstInvalid(result.errors);
  };

  // Ao corrigir um campo com erro, o erro some sem esperar um novo envio.
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    if (!clientErrors || !validator) return;
    const result = validator(readContactInput(new FormData(event.currentTarget)), t.errors);
    const next: ContactErrors = {};
    for (const f of CONTACT_FIELDS) if (clientErrors[f] && !result.ok && result.errors[f]) next[f] = result.errors[f];
    setClientErrors(next);
  };

  // A home é estática: o token do HTML é do build. Ao começar a preencher, pede um novo ao servidor.
  const onFocus = () => {
    loadValidator();
    if (tokenRequested.current) return;
    tokenRequested.current = true;
    void refreshContactToken()
      .then((fresh) => fresh && setToken(fresh))
      .catch(() => undefined);
  };

  const describedBy = (field: ContactField) => (errors[field] ? errorId(field) : undefined);
  const mail = (
    <a href={`mailto:${email}`} className="text-neon-cyan underline-offset-2 hover:underline">
      {email}
    </a>
  );

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      onInput={onInput}
      onFocus={onFocus}
      aria-labelledby="contato-title"
      className="relative flex flex-col gap-5"
    >
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="token" value={token} />

      {/* Honeypot: invisível e fora da navegação; preenchido só por robôs. */}
      <div aria-hidden="true" className="absolute top-0 -left-[10000px] size-px overflow-hidden">
        <label htmlFor="contact-website">{t.honeypot}</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={fieldId('name')}>{t.name}</Label>
          <Input
            id={fieldId('name')}
            name="name"
            autoComplete="name"
            required
            minLength={CONTACT_LIMITS.name.min}
            maxLength={CONTACT_LIMITS.name.max}
            placeholder={t.namePlaceholder}
            defaultValue={values?.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy('name')}
          />
          <FieldError id={errorId('name')}>{errors.name}</FieldError>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={fieldId('email')}>{t.email}</Label>
          <Input
            id={fieldId('email')}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder={t.emailPlaceholder}
            defaultValue={values?.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy('email')}
          />
          <FieldError id={errorId('email')}>{errors.email}</FieldError>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={fieldId('subject')}>
          {t.subject} <span className="text-text-muted normal-case">{t.optional}</span>
        </Label>
        <Input
          id={fieldId('subject')}
          name="subject"
          maxLength={CONTACT_LIMITS.subject.max}
          placeholder={t.subjectPlaceholder}
          defaultValue={values?.subject}
          aria-invalid={errors.subject ? true : undefined}
          aria-describedby={describedBy('subject')}
        />
        <FieldError id={errorId('subject')}>{errors.subject}</FieldError>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={fieldId('message')}>{t.message}</Label>
        <Textarea
          id={fieldId('message')}
          name="message"
          required
          minLength={CONTACT_LIMITS.message.min}
          maxLength={CONTACT_LIMITS.message.max}
          rows={5}
          placeholder={t.messagePlaceholder}
          defaultValue={values?.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy('message')}
        />
        <FieldError id={errorId('message')}>{errors.message}</FieldError>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <p id="contact-privacy" className="type-body-s text-text-muted md:max-w-[300px]">
          {t.privacy}
        </p>
        <Button type="submit" disabled={pending} aria-describedby="contact-privacy" className="shrink-0 md:min-w-[244px]">
          {pending ? (
            <>
              {t.sending} <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
            </>
          ) : (
            <>
              {t.submit} <ArrowRight aria-hidden="true" className="size-4" />
            </>
          )}
        </Button>
      </div>

      <div ref={statusRef} role="status" aria-live="polite" tabIndex={-1} className="outline-none empty:-mt-5">
        {pending && <p className="sr-only">{t.sending}</p>}
        {!pending && state.status === 'success' && (
          <p className="type-body-m flex items-start gap-2.5 rounded-md border border-neon-cyan/50 bg-neon-cyan/8 p-4 text-text-primary">
            <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-neon-cyan" />
            <span>
              <strong className="block text-neon-cyan">{t.successTitle}</strong> {t.successMessage}
            </span>
          </p>
        )}
        {!pending && (state.status === 'error' || state.status === 'unavailable' || state.status === 'rate-limited') && (
          <p className="type-body-m flex items-start gap-2.5 rounded-md border border-sun-pink/60 bg-sun-pink/8 p-4 text-text-primary">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sun-pink" />
            <span>
              {state.status === 'rate-limited' ? (
                <>
                  {t.rateLimited} {mail}.
                </>
              ) : (
                <>
                  <strong className="block text-sun-pink">{t.errorTitle}</strong> {t.errorMessage} {mail}.
                </>
              )}
            </span>
          </p>
        )}
        {!pending && !clientErrors && state.status === 'invalid' && <p className="type-body-s text-sun-pink">{t.invalid}</p>}
      </div>
    </form>
  );
}
