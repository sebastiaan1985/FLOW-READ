/** Alleen voor het opruimen van een lokaal profiel uit de testversie. Geen authenticatie. */
import type {Account} from '../types';

/** Houdt alleen wat we nodig hebben en valideert het (ook bij het inladen van opgeslagen data). */
export function cleanAccount(x: any): Account | null {
  if (!x || typeof x !== 'object' || (x.provider !== 'apple' && x.provider !== 'google') || typeof x.id !== 'string' || !x.id) return null;
  const text = (v: unknown, max: number) => typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;
  return {provider: x.provider, id: x.id.slice(0, 200), name: text(x.name, 40), email: text(x.email, 120)};
}
