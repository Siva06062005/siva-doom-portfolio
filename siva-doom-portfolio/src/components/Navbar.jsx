import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Menu, X, Volume2, VolumeX, Music, SquareTerminal, Bot, Gamepad2, ImageOff, Image } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SystemTelemetry from "./SystemTelemetry";
import VoiceAssistant from "./VoiceAssistant";
import { useTheme } from "../context/ThemeContext";
import { sfx } from "../utils/sfx";

const navSections = [
  ["Home", "home"],
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Certificates", "certificates"],
  ["Experience", "experience"],
  ["Contact", "contact"],
];

const navLinkVariants = {
  hidden: { opacity: 0, y: -12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  }),
};

const mobileMenuVariants = {
  hidden: { opacity: 0, y: -20, scaleY: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scaleY: 1,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.06, delayChildren: 0.05 },
  },
  exit: {
    opacity: 0,
    y: -10,
    scaleY: 0.95,
    transition: { duration: 0.25, ease: "easeIn" },
  },
};

const mobileLinkVariants = {
  hidden: { opacity: 0, x: -16 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, x: -10 },
};

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { offSvg, toggleOffSvg } = useTheme();
  const [open, setOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => sfx.enabled);
  const [musicOn, setMusicOn] = useState(() => sfx.bgmPlaying);
  const [activeSection, setActiveSection] = useState("home");

  const isArcadeRoute = ["/arcade", "/play", "/playground"].includes(location.pathname.toLowerCase());
  const isSectionPage = ["/", "/about", "/skills", "/projects", "/certificates", "/experience", "/contact"].includes(
    location.pathname.toLowerCase()
  );

  // Scroll spy using IntersectionObserver (zero layout thrashing on scroll)
  useEffect(() => {
    if (!isSectionPage) return;
    const sectionIds = ["home", "about", "skills", "projects", "certificates", "experience", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length || typeof IntersectionObserver === "undefined") return;

    const visibleRatios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = null;
        let bestRatio = 0;
        for (const id of sectionIds) {
          const ratio = visibleRatios.get(id) || 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveSection((prev) => (prev === bestId ? prev : bestId));
        }
      },
      { rootMargin: "-20% 0px -45% 0px", threshold: [0, 0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isSectionPage]);

  const scrollToSection = (id) => {
    sfx.playClick();
    setOpen(false);
    const el = document.getElementById(id);
    if (el && isSectionPage) {
      el.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", `#${id}`);
      setActiveSection(id);
    } else {
      navigate(id === "home" ? "/" : `/${id}`);
      setActiveSection(id);
    }
  };

  const openTerminalSection = () => {
    sfx.playClick();
    setOpen(false);
    const termEl = document.getElementById("terminal-section") || document.querySelector(".terminal-cli-container");
    if (termEl && isSectionPage) {
      termEl.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        const input = termEl.querySelector("input");
        if (input) input.focus();
      }, 400);
    } else {
      navigate("/skills");
      setTimeout(() => {
        const el = document.getElementById("terminal-section") || document.querySelector(".terminal-cli-container");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 350);
    }
  };

  const toggleSfx = () => {
    const newState = sfx.toggle();
    setSfxOn(newState);
    setMusicOn(sfx.bgmPlaying);
  };

  const toggleMusic = () => {
    const isPlaying = sfx.toggleBgm();
    setMusicOn(isPlaying);
    setSfxOn(sfx.enabled);
  };

  const handleToggleOffSvg = () => {
    sfx.playClick();
    toggleOffSvg();
  };

  return (
    <header className="nav-wrap">
      <SystemTelemetry />

      <nav className="nav container" role="navigation" aria-label="Main navigation">
        {/* Floating brand logo */}
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ display: "inline-block" }}
        >
          <a
            href="#home"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("home");
            }}
            onMouseEnter={() => sfx.playHover()}
          >
            <span className="brand-mark">
              <img src="/images/logo.png" alt="SIVA Logo" className="brand-logo-img" />
            </span>
            <span>
              SIVA<span className="accent">.</span>S
            </span>
          </a>
        </motion.div>

        {/* Mobile hamburger */}
        <motion.button
          className="menu-btn"
          onClick={() => {
            sfx.playClick();
            setOpen(!open);
          }}
          aria-label="Toggle navigation"
          aria-expanded={open}
          whileTap={{ scale: 0.9 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X size={20} />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Menu size={20} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Desktop links */}
        <div className="nav-links desktop-nav">
          {navSections.map(([label, id], i) => (
            <motion.div
              key={id}
              custom={i}
              variants={navLinkVariants}
              initial="hidden"
              animate="visible"
            >
              <a
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(id);
                }}
                onMouseEnter={() => sfx.playHover()}
                className={`nav-link-item ${isSectionPage && activeSection === id ? "active" : ""}`}
              >
                <span>{`// ${label}`}</span>
              </a>
            </motion.div>
          ))}

          <motion.div
            custom={navSections.length}
            variants={navLinkVariants}
            initial="hidden"
            animate="visible"
          >
            <Link
              to="/arcade"
              onClick={() => {
                sfx.playClick();
                setOpen(false);
              }}
              onMouseEnter={() => sfx.playHover()}
              className={`nav-link-item nav-arcade-link ${isArcadeRoute ? "active" : ""}`}
              title="Open Playful DevOps Arcade"
            >
              <Gamepad2 size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: "5px" }} />
              <span>// Arcade</span>
            </Link>
          </motion.div>

          <motion.button
            className={`sfx-toggle-btn ${musicOn ? "music-active" : ""}`}
            onClick={toggleMusic}
            onMouseEnter={() => sfx.playHover()}
            title={musicOn ? "Pause BGM (Loser.mp3)" : "Play BGM (Loser.mp3)"}
            aria-label="Toggle background music"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {musicOn ? (
              <span className="equalizer-bars" aria-hidden="true">
                <span /><span /><span /><span />
              </span>
            ) : (
              <Music size={16} />
            )}
            <span>{musicOn ? "BGM: ON" : "MUSIC"}</span>
          </motion.button>

          <VoiceAssistant />

          <motion.button
            className="sfx-toggle-btn"
            onClick={openTerminalSection}
            onMouseEnter={() => sfx.playHover()}
            title="Open Heisen_Elliot_Durden Cyber Terminal"
            aria-label="Open Heisen_Elliot_Durden Cyber Terminal"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <SquareTerminal size={16} />
            <span>TERMINAL</span>
          </motion.button>

          <motion.button
            className={`sfx-toggle-btn ${offSvg ? "off-svg-active" : ""}`}
            onClick={handleToggleOffSvg}
            onMouseEnter={() => sfx.playHover()}
            title={offSvg ? "OFF SVG is ON — click to show SVG images" : "Turn ON 'OFF SVG' to replace SVG images with interactive panels"}
            aria-label="Toggle OFF SVG mode"
            aria-pressed={offSvg}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {offSvg ? <ImageOff size={16} /> : <Image size={16} />}
            <span>{offSvg ? "OFF SVG: ON" : "OFF SVG"}</span>
          </motion.button>

          <motion.button
            className="sfx-toggle-btn"
            onClick={toggleSfx}
            onMouseEnter={() => sfx.playHover()}
            title={sfxOn ? "Disable Sound Effects" : "Enable HUD Sound Effects"}
            aria-label="Toggle sound effects"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {sfxOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{sfxOn ? "SFX: ON" : "SFX: OFF"}</span>
          </motion.button>
        </div>

        {/* Mobile menu overlay */}
        <AnimatePresence>
          {open && (
            <motion.div
              className="nav-links mobile-nav open"
              variants={mobileMenuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ transformOrigin: "top" }}
            >
              {navSections.map(([label, id]) => (
                <motion.div key={id} variants={mobileLinkVariants}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(id);
                    }}
                    onMouseEnter={() => sfx.playHover()}
                    className={`nav-link-item ${isSectionPage && activeSection === id ? "active" : ""}`}
                  >
                    <span>{`// ${label}`}</span>
                  </a>
                </motion.div>
              ))}

              <motion.div variants={mobileLinkVariants}>
                <Link
                  to="/arcade"
                  onClick={() => {
                    sfx.playClick();
                    setOpen(false);
                  }}
                  className={`nav-link-item nav-arcade-link ${isArcadeRoute ? "active" : ""}`}
                >
                  <Gamepad2 size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: "5px" }} />
                  <span>// Arcade</span>
                </Link>
              </motion.div>

              <motion.div variants={mobileLinkVariants}>
                <button
                  className="sfx-toggle-btn"
                  onClick={openTerminalSection}
                  style={{ justifyContent: "center", marginTop: "6px" }}
                >
                  <SquareTerminal size={16} />
                  <span>BASH // TERMINAL</span>
                </button>
              </motion.div>

              <motion.div variants={mobileLinkVariants}>
                <button
                  className={`sfx-toggle-btn ${musicOn ? "music-active" : ""}`}
                  onClick={toggleMusic}
                  style={{ justifyContent: "center" }}
                >
                  {musicOn ? (
                    <span className="equalizer-bars" aria-hidden="true">
                      <span /><span /><span /><span />
                    </span>
                  ) : <Music size={16} />}
                  <span>{musicOn ? "BGM: ON" : "MUSIC"}</span>
                </button>
              </motion.div>

              <motion.div variants={mobileLinkVariants}>
                <button
                  type="button"
                  className="voice-btn"
                  onClick={() => {
                    sfx.playClick();
                    setOpen(false);
                    window.dispatchEvent(new CustomEvent("open-veronica"));
                  }}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  <Bot size={16} />
                  <span className="voice-btn-label">// VERONICA</span>
                </button>
              </motion.div>

              <motion.div variants={mobileLinkVariants}>
                <button
                  type="button"
                  className={`sfx-toggle-btn ${offSvg ? "off-svg-active" : ""}`}
                  onClick={handleToggleOffSvg}
                  aria-pressed={offSvg}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {offSvg ? <ImageOff size={16} /> : <Image size={16} />}
                  <span>{offSvg ? "OFF SVG: ON" : "OFF SVG"}</span>
                </button>
              </motion.div>

              <motion.div variants={mobileLinkVariants}>
                <button
                  className="sfx-toggle-btn"
                  onClick={toggleSfx}
                  style={{ justifyContent: "center" }}
                >
                  {sfxOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  <span>{sfxOn ? "SFX: ON" : "SFX: OFF"}</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}