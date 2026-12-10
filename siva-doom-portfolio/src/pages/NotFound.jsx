import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home, Gamepad2, Terminal } from "lucide-react";
import { motion } from "framer-motion";
import MagneticButton from "../components/MagneticButton";
import { sfx } from "../utils/sfx";

const QUIPS = [
  "Packet routed straight into /dev/null.",
  "Kubernetes looked everywhere. Pod not found.",
  "DNS swears it wasn't DNS. (It was probably DNS.)",
  "This sector drifted out of Terraform state.",
];

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const [diagMessage, setDiagMessage] = useState(null);

  const requestedPath = location.pathname || "/unknown";

  const runDiagnostic = () => {
    sfx.playWarning();
    const quip = QUIPS[Math.floor(Math.random() * QUIPS.length)];
    setDiagMessage(quip);
  };

  return (
    <div className="not-found-page container">
      <motion.div
        className="not-found-card panel"
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          className="not-found-badge"
          animate={{ rotate: [0, -5, 5, -3, 0] }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <ShieldAlert size={32} className="accent" />
        </motion.div>

        <div className="not-found-code" aria-hidden="true">
          404
        </div>

        <span className="eyebrow">ERROR 404 // UNKNOWN ROUTE</span>

        <h1 className="glitch-text" data-text="TRANSMISSION DEAD END">
          TRANSMISSION DEAD END
        </h1>

        <p className="large-copy">
          The terminal path requested could not be resolved. The sector may have been relocated or decommissioned.
        </p>

        <div className="not-found-trace" role="status">
          <code>$ curl -I {requestedPath}</code>
          <span className="not-found-trace-err">
            HTTP/2 404 SECTOR_NOT_FOUND {diagMessage ? `— ${diagMessage}` : ""}
          </span>
        </div>

        <div className="not-found-actions">
          <MagneticButton>
            <Link to="/" className="btn btn-primary" onClick={() => sfx.playClick()}>
              <Home size={16} /> Return to Base
            </Link>
          </MagneticButton>
          <MagneticButton>
            <Link to="/arcade" className="btn btn-cyber" onClick={() => sfx.playClick()}>
              <Gamepad2 size={16} /> Play in Arcade
            </Link>
          </MagneticButton>
          <MagneticButton>
            <button
              type="button"
              onClick={runDiagnostic}
              className="btn btn-secondary"
            >
              <Terminal size={16} /> Run Diagnostic
            </button>
          </MagneticButton>
          <MagneticButton>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                if (window.history.length > 1) navigate(-1);
                else navigate("/");
              }}
              className="btn btn-secondary"
            >
              <ArrowLeft size={16} /> Go Back
            </button>
          </MagneticButton>
        </div>
      </motion.div>
    </div>
  );
}
