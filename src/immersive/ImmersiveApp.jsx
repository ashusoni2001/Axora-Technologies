import { useCallback, useMemo, useRef, useState } from "react";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import { StageContext } from "./stageContext";
import Stage from "./components/Stage";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CaseModal from "./components/CaseModal";
import Hero from "./sections/Hero";
import Expertise from "./sections/Expertise";
import Work from "./sections/Work";
import About from "./sections/About";
import Contact from "./sections/Contact";

/* The immersive design: a fixed 3D brain of dots behind the page that
   reshapes as you scroll and explore. Built only when VITE_IMMERSIVE_DESIGN=on
   (see vite.config.js); the current design lives in src/App.jsx. */
export default function ImmersiveApp() {
  const engine = useRef(null);
  const [failed, setFailed] = useState(false);
  const [caseId, setCaseId] = useState(null);

  const onReady = useCallback((e) => {
    engine.current = e;
  }, []);
  const onFail = useCallback(() => setFailed(true), []);

  const stage = useMemo(
    () => ({
      fire: () => engine.current?.fire(),
      failed,
    }),
    [failed]
  );

  const openCase = useCallback((id) => {
    setCaseId(id);
    engine.current?.fire();
  }, []);
  const closeCase = useCallback(() => setCaseId(null), []);

  return (
    <ErrorBoundary>
      <StageContext.Provider value={stage}>
        <Stage onReady={onReady} onFail={onFail} />
        <Header />
        <main>
          <Hero />
          <Expertise />
          <Work onOpenCase={openCase} />
          <About />
          <Contact />
        </main>
        <Footer />
        <CaseModal id={caseId} onClose={closeCase} />
      </StageContext.Provider>
    </ErrorBoundary>
  );
}
