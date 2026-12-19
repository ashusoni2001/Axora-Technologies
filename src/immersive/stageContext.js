import { createContext, useContext } from "react";

const noop = () => {};

/* Lets any section talk to the 3D stage without prop-drilling:
   fire()  — pulse the brain (a deliberate visitor action)
   failed  — true when WebGL is unavailable (sections then reveal at once) */
export const StageContext = createContext({ fire: noop, failed: false });

export const useStage = () => useContext(StageContext);
