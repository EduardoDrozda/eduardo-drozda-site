# Proposal

## Why

O formulário de contato atual é simulado: `ContactService` apenas faz `console.log` e retorna sucesso, então toda mensagem enviada pelo site se perde enquanto o visitante acredita que foi entregue. O novo site precisa de um envio real, pronto para qualquer servidor SMTP, protegido contra spam e honesto quando o envio não está configurado.

## What Changes

- Formulário de contato (nome, email, assunto opcional, mensagem) na seção Contato da home, nos dois idiomas, conforme o design v2 (janela `contato.sh`).
- Envio real no servidor via SMTP genérico configurado por variáveis de ambiente, com destino `eduardodrozda@outlook.com` e `Reply-To` do visitante.
- Estado "temporariamente indisponível" com o email direto quando o SMTP não está configurado (reaproveitando o texto `form.disabled` do i18n atual).
- Proteções anti-spam: honeypot, tempo mínimo de preenchimento, validação no servidor e limite de envios por origem.
- Estados de carregamento, sucesso e erro acessíveis; funciona mesmo sem JavaScript.
- Aviso de privacidade (LGPD) sobre o uso dos dados apenas para responder.

## Capabilities

### New Capabilities

- `contact-form`: coleta, validação, proteção e entrega por email das mensagens enviadas pelo site, incluindo o comportamento quando o envio não está configurado.

### Modified Capabilities

<!-- Nenhuma. -->

## Impact

- **Depende de**: `v2-site-pages` (seção Contato que reserva a área do formulário) e `nextjs-foundation` (conteúdo e textos de UI).
- **Código**: Server Action de contato, esquema de validação compartilhado, componente do formulário, módulo de transporte de email, `.env.example`.
- **Dependências**: `nodemailer`, biblioteca de validação de esquema (zod), componentes de formulário do shadcn/ui.
- **Infra/segredos**: variáveis `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM`, `CONTACT_TO` e `CONTACT_SECRET` (assinatura anti-spam) na Vercel, definidas pelo usuário quando escolher o provedor SMTP.
