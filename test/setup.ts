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
