import { useEffect } from "react";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import { shared } from "../data/desk";
import { ABOUT, CONTACT, SERVICES } from "../data/deskPages";
import { pageView, watchLinks } from "./analytics";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { RouterProvider } from "./router";
import { useRoute } from "./route";
import { StageProvider } from "./stage/Stage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Home from "./pages/Home";
import Services from "./pages/Services";

/* Every page of data/deskPages.js. */
const pages = {
  "/": Home,
  [SERVICES]: Services,
  [ABOUT]: About,
  [CONTACT]: Contact,
};

function Shell() {
  const { path, search, leaving } = useRoute();
  const Page = pages[path] ?? Home;
  useEffect(() => pageView(path), [path]);
  useEffect(watchLinks, []);
  return (
    <>
      <a className="skip" href="#content">
        {shared.skip}
      </a>
      {/* from the moment a link is pressed the bar shows where you are going */}
      <Header path={leaving || path} />
      <div id="content" className={leaving ? "page leaving" : "page"}>
        <Page key={path + search} />
        <Footer path={path} />
      </div>
    </>
  );
}

/* The Clear Desk design: four pages, and one stage of dots and 3D objects behind all of them. */
export default function DeskApp() {
  return (
    <ErrorBoundary>
      <StageProvider>
        <RouterProvider>
          <Shell />
        </RouterProvider>
      </StageProvider>
    </ErrorBoundary>
  );
}
