/**
 * Mantém o visitante na mesma seção ao trocar de idioma: antes de navegar guarda a seção visível
 * (id + quanto dela já foi rolado) e, na página do outro idioma, rola até o mesmo ponto.
 */
const KEY = 'lang-switch-anchor';
const ANCHORS = 'main section[id], main h2[id]';
/** Altura aproximada da barra fixa: a seção "atual" é a que está logo abaixo dela. */
const HEADER_OFFSET = 120;

interface Anchor {
  id: string;
  offset: number;
  to: string;
}

export function rememberSection(to: string): void {
  let best: HTMLElement | null = null;
  for (const el of document.querySelectorAll<HTMLElement>(ANCHORS)) {
    const top = el.getBoundingClientRect().top;
    if (top <= HEADER_OFFSET && (!best || top > best.getBoundingClientRect().top)) best = el;
  }
  if (!best) {
    sessionStorage.removeItem(KEY);
    return;
  }
  const anchor: Anchor = { id: best.id, offset: HEADER_OFFSET - best.getBoundingClientRect().top, to };
  sessionStorage.setItem(KEY, JSON.stringify(anchor));
}

export function restoreSection(pathname: string): void {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return;
  sessionStorage.removeItem(KEY);
  try {
    const anchor = JSON.parse(raw) as Anchor;
    if (anchor.to !== pathname) return;
    const el = document.getElementById(anchor.id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET + anchor.offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  } catch {
    // valor inválido: mantém a posição atual
  }
}

/* ------------------------------------------------------------------ */
/* Menu mobile aberto durante a troca de idioma                         */
/* ------------------------------------------------------------------ */

const MENU_KEY = 'lang-switch-menu';
/** Só vale para a navegação que acabou de acontecer (evita reabrir o menu numa visita posterior). */
const MENU_TTL_MS = 5000;

/** Chamado ao trocar o idioma pelo menu mobile: o menu reabre na página do outro idioma. */
export function rememberMenuOpen(): void {
  sessionStorage.setItem(MENU_KEY, String(Date.now()));
}

export function consumeMenuOpen(): boolean {
  const at = Number(sessionStorage.getItem(MENU_KEY));
  sessionStorage.removeItem(MENU_KEY);
  return Number.isFinite(at) && at > 0 && Date.now() - at < MENU_TTL_MS;
}
