// Vitest 2.1 + jsdom 25 조합에서 window.localStorage가 plain object로 떨어져
// Storage.prototype 메서드(clear/getItem 등)가 없다. Zustand persist와
// useBoardMode 테스트(beforeEach의 localStorage.clear())가 이에 의존하므로
// 최소 Storage 폴리필을 깔아둔다.
if (typeof window !== "undefined") {
  const hasStorage =
    window.localStorage &&
    typeof (window.localStorage as Storage).clear === "function";
  if (!hasStorage) {
    const store = new Map<string, string>();
    const storage: Storage = {
      get length() {
        return store.size;
      },
      clear() {
        store.clear();
      },
      getItem(key) {
        return store.has(key) ? (store.get(key) as string) : null;
      },
      key(index) {
        return Array.from(store.keys())[index] ?? null;
      },
      removeItem(key) {
        store.delete(key);
      },
      setItem(key, value) {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, "localStorage", {
      value: storage,
      configurable: true,
      writable: true,
    });
  }
}

// jsdom은 matchMedia를 구현하지 않는다. useBoardMode 테스트에서 필요.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) => {
    const listeners = new Set<(e: MediaQueryListEvent) => void>();
    const mql: MediaQueryList = {
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_t: string, l: EventListenerOrEventListenerObject) => listeners.add(l as (e: MediaQueryListEvent) => void),
      removeEventListener: (_t: string, l: EventListenerOrEventListenerObject) => listeners.delete(l as (e: MediaQueryListEvent) => void),
      addListener: (l) => listeners.add(l as (e: MediaQueryListEvent) => void),
      removeListener: (l) => listeners.delete(l as (e: MediaQueryListEvent) => void),
      dispatchEvent: () => true,
    };
    return mql;
  };
}
