import { createContext, useContext, useSyncExternalStore } from "react";

/** mode: loading → live, or off (no WebGL, or the visitor asked for less motion): still pictures instead. */
export const Context = createContext({ engine: null, mode: "off" });
export const useStage = () => useContext(Context);

export function useMedia(query) {
  return useSyncExternalStore(
    (changed) => {
      const m = matchMedia(query);
      m.addEventListener("change", changed);
      return () => m.removeEventListener("change", changed);
    },
    () => matchMedia(query).matches
  );
}
/** Two columns: pictures have a side of their own. */
export const useWide = () => useMedia("(min-width: 1001px)");
