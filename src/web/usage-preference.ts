// The player's choice about usage statistics, kept in this browser. Pure over the storage it is
// given; the browser's localStorage is passed in by analytics.ts.
import { z } from 'zod';

type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const KEY = 'sliding-puzzle:usage-statistics';
const offSchema = z.literal('off');
/**
 * The opt-out from ciunkos.com/privacy, shared by every tool on the domain. Only ever read here:
 * this page's switch keeps its own key.
 */
const SITE_OPT_OUT_KEY = 'ph_optout';
/** The owner's mark on the domain: set by `?i=1`, removed by `?i=0`. */
const INTERNAL_KEY = 'ph_internal';
const setSchema = z.literal('1');

/**
 * True when the player switched statistics off here or for the whole site; storage that cannot be
 * read counts as off.
 */
export function readOptedOut(storage: PreferenceStorage): boolean {
  try {
    return (
      offSchema.safeParse(storage.getItem(KEY)).success ||
      setSchema.safeParse(storage.getItem(SITE_OPT_OUT_KEY)).success
    );
  } catch {
    return true;
  }
}

export interface InternalMarker {
  /** This browser is the owner's: every event says `internal: true`. */
  internal: boolean;
  /** The address to show instead (path, the other parameters, hash) when `?i` was in it. */
  address: string | undefined;
}

/**
 * Reads the owner's `?i=1` / `?i=0` from `href` into storage, and says whether this browser is
 * marked and what the address is without `?i`. Storage that cannot be used is not the owner's.
 */
export function applyInternalMarker(storage: PreferenceStorage, href: string): InternalMarker {
  const url = new URL(href);
  const asked = url.searchParams.get('i');
  const given = asked === '1' || asked === '0';
  // The other parameters stay exactly as written (`?fps` stays `?fps`, not `?fps=`).
  const rest = url.search
    .slice(1)
    .split('&')
    .filter((pair) => pair !== '' && new URLSearchParams(pair).keys().next().value !== 'i')
    .join('&');
  const address = given ? `${url.pathname}${rest ? `?${rest}` : ''}${url.hash}` : undefined;
  try {
    if (asked === '1') storage.setItem(INTERNAL_KEY, '1');
    if (asked === '0') storage.removeItem(INTERNAL_KEY);
    return { internal: setSchema.safeParse(storage.getItem(INTERNAL_KEY)).success, address };
  } catch {
    return { internal: false, address };
  }
}

/** Best effort: a browser that blocks storage reads as off anyway. */
export function writeOptedOut(storage: PreferenceStorage, off: boolean): void {
  try {
    if (off) storage.setItem(KEY, 'off');
    else storage.removeItem(KEY);
  } catch {
    // Nothing to keep it in.
  }
}

export function usageLabel(off: boolean): string {
  return `Usage statistics: ${off ? 'off' : 'on'}`;
}
