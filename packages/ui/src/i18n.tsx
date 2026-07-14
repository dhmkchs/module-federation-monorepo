import { useSyncExternalStore } from "react";

// Supported languages. Add a code here + a matching entry in every dictionary.
export type Lang = "ko" | "en" | "ja";

export const LANGS: { code: Lang; label: string }[] = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
];

const DEFAULT_LANG: Lang = "ko";

type Store = {
  lang: Lang;
  readonly listeners: Set<() => void>;
  setLang(next: Lang): void;
  subscribe(cb: () => void): () => void;
  getSnapshot(): Lang;
};

// The store must be ONE instance shared by the host and every remote. `@mf/ui`
// is bundled build-time into each app, so each app would otherwise create its
// own store. We pin it on globalThis so the first app to load wins and everyone
// — across the Module Federation boundary — reads/writes the same language.
const STORE_KEY = "__MF_I18N_STORE__";
const PERSIST_KEY = "mf.lang";

function isLang(value: unknown): value is Lang {
  return LANGS.some((l) => l.code === value);
}

function readPersisted(): Lang {
  if (typeof localStorage === "undefined") return DEFAULT_LANG;
  const saved = localStorage.getItem(PERSIST_KEY);
  return isLang(saved) ? saved : DEFAULT_LANG;
}

function createStore(): Store {
  const store: Store = {
    lang: readPersisted(),
    listeners: new Set(),
    setLang(next) {
      if (!isLang(next) || store.lang === next) return;
      store.lang = next;
      if (typeof localStorage !== "undefined") localStorage.setItem(PERSIST_KEY, next);
      // Notify every subscriber — host header, remote apps, standalone switchers.
      store.listeners.forEach((cb) => cb());
    },
    subscribe(cb) {
      store.listeners.add(cb);
      return () => {
        store.listeners.delete(cb);
      };
    },
    getSnapshot() {
      return store.lang;
    },
  };
  return store;
}

const globalScope = globalThis as typeof globalThis & { [STORE_KEY]?: Store };
const store: Store = globalScope[STORE_KEY] ?? (globalScope[STORE_KEY] = createStore());

/** Read the current language and re-render on change (works in host + remotes). */
export function useLang(): Lang {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

/** Change the language for everyone — host call propagates to all remotes. */
export function setLang(next: Lang): void {
  store.setLang(next);
}

/** A translation dictionary: one string map per language. */
export type Dict = Record<Lang, Record<string, string>>;

/**
 * Bind a dictionary to the live language. Returns `t(key, params?)` which
 * re-renders the caller whenever the shared language changes. `{name}` tokens
 * in a string are replaced from `params`, falling back to the default language.
 */
export function useT(dict: Dict) {
  const lang = useLang();
  return (key: string, params?: Record<string, string | number>): string => {
    const template = dict[lang]?.[key] ?? dict[DEFAULT_LANG]?.[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (_, token: string) =>
      token in params ? String(params[token]) : `{${token}}`,
    );
  };
}
