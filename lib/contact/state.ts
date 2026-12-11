import type { ContactErrors, ContactInput } from './schema';

/** Estado devolvido pela Server Action ao formulário (com e sem JavaScript). */
export type ContactStatus = 'idle' | 'success' | 'invalid' | 'error' | 'rate-limited' | 'unavailable';

export interface ContactState {
  status: ContactStatus;
  /** Erros por campo (status `invalid`). */
  errors?: ContactErrors;
  /** Conteúdo digitado, devolvido para não se perder em erro. */
  values?: ContactInput;
  /** Muda a cada resposta, para o cliente reagir mesmo a dois sucessos seguidos. */
  id?: number;
}

export const initialContactState: ContactState = { status: 'idle' };
