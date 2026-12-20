import ErrorBoundary from "../components/ui/ErrorBoundary";
import { shared } from "../data/desk";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { RouterProvider } from "./router";
import { useRoute } from "./route";
import { StageProvider } from "./stage/Stage";
import About from "./pages/About";
import Automation from "./pages/Automation";
import Consulting from "./pages/Consulting";
import Contact from "./pages/Contact";
import Home from "./pages/Home";
import Invoice from "./pages/Invoice";
import Software from "./pages/Software";

/* Addresses as in data/deskPages.js. */
const pages = {
  "/": Home,
  "/services/ai-workflow-automation": Automation,
  "/services/custom-software-integrations": Software,
  "/services/ai-software-consulting": Consulting,
  "/solutions/invoice-purchase-order-automation": Invoice,
  "/about": About,
  "/contact": Contact,
};

function Shell() {
  const { path, search, leaving } = useRoute();
  const Page = pages[path] ?? Home;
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

/* The Clear Desk design: seven pages, and one stage of dots and 3D objects behind all of them. */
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
