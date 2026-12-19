/**
 * Creates a small localStorage store that can be read and written by React hooks.
 *
 * This keeps browser storage logic in one place. The parser is responsible for
 * validating and converting the raw JSON value into the data shape the app uses.
 */
export function createLocalStorageStore<T>({
  key,
  eventName,
  emptyValue,
  parse,
}: {
  key: string;
  eventName: string;
  emptyValue: T;
  parse: (value: unknown) => T;
}) {
  let cachedRaw: string | null = null;
  let cachedValue = emptyValue;

  function read(): T {
    if (typeof window === "undefined") return emptyValue;

    try {
      const raw = window.localStorage.getItem(key);

      if (raw === cachedRaw) return cachedValue;

      cachedRaw = raw;
      cachedValue = raw ? parse(JSON.parse(raw)) : emptyValue;
      return cachedValue;
    } catch {
      cachedRaw = null;
      cachedValue = emptyValue;
      return emptyValue;
    }
  }

  function write(value: T) {
    if (typeof window === "undefined") return;

    const raw = JSON.stringify(value);
    cachedRaw = raw;
    cachedValue = value;
    window.localStorage.setItem(key, raw);
    window.dispatchEvent(new Event(eventName));
  }

  function subscribe(callback: () => void) {
    if (typeof window === "undefined") return () => {};

    function handleStorage(event: StorageEvent) {
      if (event.key === key) callback();
    }

    window.addEventListener(eventName, callback);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(eventName, callback);
      window.removeEventListener("storage", handleStorage);
    };
  }

  function getServerSnapshot(): T {
    return emptyValue;
  }

  return { read, write, subscribe, getServerSnapshot };
}
