/** Limite de envios por origem. A interface permite trocar o store em memória por um compartilhado (ex.: Upstash). */
export interface RateLimiter {
  /** Registra uma tentativa; retorna `false` quando a origem já atingiu o limite na janela. */
  hit(key: string, now?: number): boolean;
}

export const CONTACT_RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

/**
 * Janela deslizante em memória. Em serverless vale por instância (melhor esforço),
 * o que é aceitável para o volume de um portfólio.
 */
export class MemoryRateLimiter implements RateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number = CONTACT_RATE_LIMIT.limit,
    private readonly windowMs: number = CONTACT_RATE_LIMIT.windowMs,
  ) {}

  hit(key: string, now: number = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > 10_000) this.prune(now);
    return true;
  }

  private prune(now: number) {
    for (const [key, times] of this.hits) if (times.every((t) => now - t >= this.windowMs)) this.hits.delete(key);
  }
}
