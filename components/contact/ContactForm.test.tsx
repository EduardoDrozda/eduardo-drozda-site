import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getUi } from '@/content';
import type { ContactState } from '@/lib/contact/state';
import { ContactForm } from './ContactForm';

const actions = vi.hoisted(() => ({
  sendContact: vi.fn<(prev: ContactState, data: FormData) => Promise<ContactState>>(),
  refreshContactToken: vi.fn<() => Promise<string | null>>(),
}));
vi.mock('@/app/[lang]/_actions/contact', () => actions);
const track = vi.hoisted(() => vi.fn());
vi.mock('@vercel/analytics', () => ({ track }));

const t = getUi('pt-BR').sections.contact.form;

function setup() {
  render(<ContactForm lang="pt-BR" token="1800000000000.assinatura" permalink="/#contato" email="eduardodrozda@outlook.com" t={t} />);
  return userEvent.setup();
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nome'), 'Ana Souza');
  await user.type(screen.getByLabelText('Email'), 'ana@empresa.com');
  await user.type(screen.getByLabelText(/Assunto/), 'Projeto');
  await user.type(screen.getByLabelText('Mensagem'), 'Olá! Vamos conversar sobre um projeto?');
}

describe('ContactForm', () => {
  beforeEach(() => {
    actions.sendContact.mockReset();
    actions.refreshContactToken.mockReset().mockResolvedValue('1800000009999.nova');
    track.mockClear();
    document.documentElement.lang = 'pt-BR';
    window.history.pushState({}, '', '/');
  });
  afterEach(cleanup);

  it('email inválido: não envia, liga a mensagem por aria-describedby e foca o campo', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Nome'), 'Ana Souza');
    await user.type(screen.getByLabelText('Email'), 'ana@');
    await user.type(screen.getByLabelText('Mensagem'), 'Mensagem com tamanho suficiente');
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));

    expect(actions.sendContact).not.toHaveBeenCalled();
    const email = screen.getByLabelText('Email');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription(t.errors.emailInvalid);
    expect(email).toHaveFocus();

    await user.clear(email);
    await user.type(email, 'ana@empresa.com');
    expect(email).not.toHaveAttribute('aria-invalid');
  });

  it('renova o token no primeiro foco (a home é estática)', async () => {
    const user = setup();
    await user.click(screen.getByLabelText('Nome'));
    await user.click(screen.getByLabelText('Email'));
    expect(actions.refreshContactToken).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.querySelector('input[name="token"]')).toHaveValue('1800000009999.nova'));
  });

  it('desabilita o botão durante o envio e anuncia sucesso com foco no status', async () => {
    let resolve!: (s: ContactState) => void;
    actions.sendContact.mockImplementation(() => new Promise((r) => (resolve = r)));
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));

    const button = await screen.findByRole('button', { name: /Enviando/ });
    expect(button).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Enviando');

    const sent = actions.sendContact.mock.calls[0]![1];
    expect(Object.fromEntries(sent)).toMatchObject({ lang: 'pt-BR', name: 'Ana Souza', email: 'ana@empresa.com', website: '' });

    await act(async () => resolve({ status: 'success', id: 1 }));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(t.successTitle);
    expect(status).toHaveFocus();
    expect(screen.getByRole('button', { name: /Enviar mensagem/ })).toBeEnabled();
  });

  it('contact_success sai só com lang e path, sem dados do formulário', async () => {
    actions.sendContact.mockResolvedValue({ status: 'success', id: 2 });
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));
    await waitFor(() => expect(track).toHaveBeenCalledTimes(1));
    expect(track).toHaveBeenCalledWith('contact_success', { lang: 'pt-BR', path: '/' });
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/Ana|empresa|Projeto|Olá/);
  });

  it('erro de envio: mensagem com o email alternativo e o texto digitado preservado', async () => {
    const values = { name: 'Ana Souza', email: 'ana@empresa.com', subject: 'Projeto', message: 'Olá! Vamos conversar sobre um projeto?' };
    actions.sendContact.mockResolvedValue({ status: 'error', values, id: 3 });
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));

    const status = await screen.findByRole('status');
    await waitFor(() => expect(status).toHaveTextContent(t.errorTitle));
    expect(screen.getByRole('link', { name: 'eduardodrozda@outlook.com' })).toHaveAttribute('href', 'mailto:eduardodrozda@outlook.com');
    expect(screen.getByLabelText('Mensagem')).toHaveValue(values.message);
    expect(screen.getByLabelText('Nome')).toHaveValue(values.name);
    expect(track).not.toHaveBeenCalled();
  });

  it('erro de validação do servidor foca o primeiro campo inválido', async () => {
    actions.sendContact.mockResolvedValue({
      status: 'invalid',
      errors: { message: t.errors.messageLength },
      values: { name: 'Ana Souza', email: 'ana@empresa.com', subject: '', message: 'Olá! Vamos conversar sobre um projeto?' },
      id: 4,
    });
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /Enviar mensagem/ }));
    await waitFor(() => expect(screen.getByLabelText('Mensagem')).toHaveFocus());
    expect(screen.getByLabelText('Mensagem')).toHaveAccessibleDescription(t.errors.messageLength);
  });

  it('honeypot fica fora da árvore de acessibilidade e da navegação por teclado', () => {
    setup();
    const honeypot = document.querySelector('input[name="website"]')!;
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByText(t.privacy)).toBeInTheDocument();
  });
});
