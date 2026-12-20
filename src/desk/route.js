import { createContext, useContext } from "react";

/** Which page is showing. `leaving` is the address being opened, from the press of a link until that page is there. */
export const Route = createContext({ path: "/", search: "", leaving: null });
export const useRoute = () => useContext(Route);
