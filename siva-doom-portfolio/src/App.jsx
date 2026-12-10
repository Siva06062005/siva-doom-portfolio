import { useEffect, lazy, Suspense } from "react";
import { useLocation, Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";
import ScrollProgress from "./components/ScrollProgress";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BackgroundEffects from "./components/BackgroundEffects";
import SectionDivider from "./components/SectionDivider";
import Home from "./pages/Home";

const About = lazy(() => import("./pages/About"));
const Skills = lazy(() => import("./pages/Skills"));
const Projects = lazy(() => import("./pages/Projects"));
const Certificates = lazy(() => import("./pages/Certificates"));
const Experience = lazy(() => import("./pages/Experience"));
const Contact = lazy(() => import("./pages/Contact"));
const Arcade = lazy(() => import("./pages/Arcade"));
const NotFound = lazy(() => import("./pages/NotFound"));

function SectionFallback() {
  return <div style={{ minHeight: "320px" }} aria-hidden="true" />;
}

function PortfolioLanding() {
  return (
    <main id="main-content" className="single-page-layout">
      <section id="home" className="page-section">
        <Home />
      </section>

      <SectionDivider nextTarget="about" nextLabel="02 // PROFILE & DOSSIER" />

      <section id="about" className="page-section">
        <Suspense fallback={<SectionFallback />}>
          <About />
        </Suspense>
      </section>

      <SectionDivider nextTarget="skills" nextLabel="03 // TECHNICAL ARSENAL" />

      <section id="skills" className="page-section">
        <Suspense fallback={<SectionFallback />}>
          <Skills />
        </Suspense>
      </section>

      <SectionDivider nextTarget="projects" nextLabel="04 // TACTICAL BUILDS" />

      <section id="projects" className="page-section">
        <Suspense fallback={<SectionFallback />}>
          <Projects />
        </Suspense>
      </section>

      <SectionDivider nextTarget="certificates" nextLabel="05 // CREDENTIAL VERIFICATION" />

      <section id="certificates" className="page-section">
        <Suspense fallback={<SectionFallback />}>
          <Certificates />
        </Suspense>
      </section>

      <SectionDivider nextTarget="experience" nextLabel="06 // SERVICE TIMELINE" />

      <section id="experience" className="page-section">
        <Suspense fallback={<SectionFallback />}>
          <Experience />
        </Suspense>
      </section>

      <SectionDivider nextTarget="contact" nextLabel="07 // TRANSMISSION UPLINK" />

      <section id="contact" className="page-section">
        <Suspense fallback={<SectionFallback />}>
          <Contact />
        </Suspense>
      </section>
    </main>
  );
}

export default function App() {
  const location = useLocation();

  // Ensure website starts smoothly from the beginning (top) on initial open / reload
  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      if (window.location.pathname === "/") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }

      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
  }, []);

  // Handle in-page navigation if the user clicks a specific section route
  useEffect(() => {
    const rawPath = location.pathname.replace("/", "").toLowerCase();
    if (rawPath && ["about", "skills", "projects", "certificates", "experience", "contact"].includes(rawPath)) {
      const el = document.getElementById(rawPath);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.pathname]);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <div className="app">
            <ScrollProgress />
            <BackgroundEffects />
            <ScrollToTop />
            <Navbar />
            <Suspense fallback={<SectionFallback />}>
              <Routes>
                <Route path="/" element={<PortfolioLanding />} />
                <Route path="/about" element={<PortfolioLanding />} />
                <Route path="/skills" element={<PortfolioLanding />} />
                <Route path="/projects" element={<PortfolioLanding />} />
                <Route path="/certificates" element={<PortfolioLanding />} />
                <Route path="/experience" element={<PortfolioLanding />} />
                <Route path="/contact" element={<PortfolioLanding />} />
                <Route path="/arcade" element={<Arcade />} />
                <Route path="/play" element={<Arcade />} />
                <Route path="/playground" element={<Arcade />} />
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <Footer />
          </div>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}