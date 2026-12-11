import { Mail } from 'lucide-react';

/** Estado honesto quando o envio não está configurado: email direto, sem formulário. */
export function ContactUnavailable({ title, message, email }: { title: string; message: string; email: string }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <p className="type-heading-m text-text-primary">{title}</p>
      <p className="type-body-s text-text-secondary">{message}</p>
      <a href={`mailto:${email}`} className="type-body-m inline-flex min-h-11 items-center gap-2 text-neon-cyan hover:underline">
        <Mail aria-hidden="true" className="size-4" />
        {email}
      </a>
    </div>
  );
}
