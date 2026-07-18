import { useEffect, useState } from "react";

type InitialValue<T> = T | (() => T);

function resolveInitialValue<T>(initialValue: InitialValue<T>): T {
  if (typeof initialValue === "function") {
    return (initialValue as () => T)();
  }
  return initialValue;
}

export function useLocalStorage<T>(key: string, initialValue: InitialValue<T>) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) {
        return resolveInitialValue(initialValue);
      }
      return JSON.parse(saved) as T;
    } catch {
      return resolveInitialValue(initialValue);
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
