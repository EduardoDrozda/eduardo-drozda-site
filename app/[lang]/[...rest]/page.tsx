import { notFound } from 'next/navigation';

/** Qualquer caminho sem rota dentro de um idioma responde 404 com a página localizada. */
export default function CatchAll() {
  notFound();
}
