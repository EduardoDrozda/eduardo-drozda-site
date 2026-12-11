import { describe, expect, it } from 'vitest';
import { getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import { readContactInput, validateContact as validate, type ContactInput } from './schema';

const validateContact = (input: ContactInput, lang: Locale) => validate(input, getUi(lang).sections.contact.form.errors);

const valid: ContactInput = {
  name: 'Ana Souza',
  email: 'ana@empresa.com',
  subject: 'Projeto de IA',
  message: 'Olá! Gostaria de conversar sobre um projeto.',
};

describe('validateContact', () => {
  it('aceita dados válidos e assunto vazio', () => {
    expect(validateContact(valid, 'pt-BR')).toEqual({ ok: true, data: valid });
    expect(validateContact({ ...valid, subject: '' }, 'en').ok).toBe(true);
  });

  it('respeita os limites do spec', () => {
    const check = (patch: Partial<ContactInput>) => validateContact({ ...valid, ...patch }, 'pt-BR');
    expect(check({ name: 'A' }).ok).toBe(false);
    expect(check({ name: 'Ab' }).ok).toBe(true);
    expect(check({ name: 'a'.repeat(80) }).ok).toBe(true);
    expect(check({ name: 'a'.repeat(81) }).ok).toBe(false);
    expect(check({ subject: 's'.repeat(120) }).ok).toBe(true);
    expect(check({ subject: 's'.repeat(121) }).ok).toBe(false);
    expect(check({ message: 'curta' }).ok).toBe(false);
    expect(check({ message: 'm'.repeat(10) }).ok).toBe(true);
    expect(check({ message: 'm'.repeat(5000) }).ok).toBe(true);
    expect(check({ message: 'm'.repeat(5001) }).ok).toBe(false);
  });

  it('rejeita email sem domínio com mensagem no idioma da página', () => {
    expect(validateContact({ ...valid, email: 'ana@' }, 'pt-BR')).toEqual({
      ok: false,
      errors: { email: 'Informe um email válido, como nome@dominio.com.' },
    });
    expect(validateContact({ ...valid, email: 'ana' }, 'en')).toEqual({
      ok: false,
      errors: { email: 'Enter a valid email, such as name@domain.com.' },
    });
  });

  it('bloqueia tentativa de injeção de cabeçalho no assunto e no nome', () => {
    const subject = validateContact({ ...valid, subject: 'Oi\r\nBcc: vitima@exemplo.com' }, 'pt-BR');
    expect(subject).toEqual({ ok: false, errors: { subject: 'Este campo não aceita quebras de linha.' } });
    expect(validateContact({ ...valid, name: 'Ana\nBcc: x@y.com' }, 'en').ok).toBe(false);
    expect(validateContact({ ...valid, email: 'ana@empresa.com\r\nBcc: x@y.com' }, 'en').ok).toBe(false);
  });

  it('permite quebras de linha só na mensagem', () => {
    expect(validateContact({ ...valid, message: 'Linha 1\nLinha 2\nLinha 3' }, 'pt-BR').ok).toBe(true);
  });
});

describe('readContactInput', () => {
  it('apara espaços e trata campos ausentes como vazios', () => {
    const data = new FormData();
    data.set('name', '  Ana  ');
    data.set('email', ' ana@empresa.com ');
    expect(readContactInput(data)).toEqual({ name: 'Ana', email: 'ana@empresa.com', subject: '', message: '' });
  });
});
