import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Gamepad2,
  Bug,
  ShieldCheck,
  Zap,
  RotateCcw,
  Trophy,
  Dice5,
  Volume2,
  VolumeX,
  ArrowLeft,
  Flame,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import PageShell from "../components/PageShell";
import MagneticButton from "../components/MagneticButton";
import { sfx } from "../utils/sfx";

const GRID_SIZE = 12;
const ROUND_SECONDS = 30;
const HIGH_SCORE_KEY = "siva-arcade-highscore";

const NODE_TYPES = [
  { kind: "bug", label: "404 ERR", points: 100, weight: 32 },
  { kind: "bug", label: "OOM KILL", points: 120, weight: 22 },
  { kind: "bug", label: "DDOS PKT", points: 140, weight: 18 },
  { kind: "bonus", label: "ZERO-DAY", points: 300, weight: 8 },
  { kind: "healthy", label: "200 OK", points: -50, weight: 20 },
];

function pickNodeType() {
  const total = NODE_TYPES.reduce((acc, n) => acc + n.weight, 0);
  let r = Math.random() * total;
  for (const item of NODE_TYPES) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return NODE_TYPES[0];
}

const DEPLOY_VERDICTS = [
  {
    verdict: "SHIP IT (NO FEAR)",
    risk: 18,
    status: "SAFE",
    color: "#39e68b",
    note: "CI pipeline is greener than Doom's armor. Proceed with confidence.",
  },
  {
    verdict: "WAIT UNTIL MONDAY",
    risk: 86,
    status: "HIGH RISK",
    color: "#c23030",
    note: "Deploying at 4:58 PM on Friday summons PagerDuty at 5:02 PM.",
  },
  {
    verdict: "IT'S ALWAYS DNS",
    risk: 64,
    status: "SUSPECT",
    color: "#d4a648",
    note: "Before pushing code, flush DNS twice and blame the upstream cache.",
  },
  {
    verdict: "WORKS ON MY DOCKER",
    risk: 49,
    status: "COIN FLIP",
    color: "#22d1ee",
    note: "Container runs locally at 100% purity. Prod environment variables TBD.",
  },
  {
    verdict: "TERRAFORM SAYS NO",
    risk: 77,
    status: "DRIFT",
    color: "#c23030",
    note: "Plan wants to destroy 14 databases to rename 1 tag. Abort mission.",
  },
  {
    verdict: "99.1% PURE DEPLOY",
    risk: 12,
    status: "OPTIMAL",
    color: "#39e68b",
    note: "Zero-downtime blue/green swap ready. Latency holding steady at 14ms.",
  },
];

const SYNTH_PADS = [
  { key: "1", note: "C4", freq: 261.63, type: "triangle", label: "KERNEL" },
  { key: "2", note: "D4", freq: 293.66, type: "triangle", label: "DOCKER" },
  { key: "3", note: "E4", freq: 329.63, type: "sine", label: "INGRESS" },
  { key: "4", note: "G4", freq: 392.0, type: "sine", label: "TERRA" },
  { key: "5", note: "A4", freq: 440.0, type: "sawtooth", label: "PULSE" },
  { key: "6", note: "C5", freq: 523.25, type: "sine", label: "UPTIME" },
  { key: "7", note: "E5", freq: 659.25, type: "triangle", label: "DEPLOY" },
  { key: "8", note: "FX", freq: 880.0, type: "square", label: "LASER" },
];

export default function Arcade() {
  // ── Game 1: Production Rack Defense ───────────────────────────
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [slots, setSlots] = useState(() => Array(GRID_SIZE).fill(null));
  const [gameMsg, setGameMsg] = useState("Intercept red bugs & zero-days. Don't click green 200 OK pods!");

  const spawnTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);

  // ── Game 2: Friday Deploy Oracle ──────────────────────────────
  const [oracle, setOracle] = useState(DEPLOY_VERDICTS[0]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [panicActive, setPanicActive] = useState(false);

  // ── Game 3: Cyber Synth Matrix ────────────────────────────────
  const [synthMuted, setSynthMuted] = useState(false);
  const [activePad, setActivePad] = useState(null);
  const padTimerRef = useRef(null);
  const synthCtxRef = useRef(null);

  const stopGameTimers = useCallback(() => {
    clearInterval(spawnTimerRef.current);
    clearInterval(countdownTimerRef.current);
  }, []);

  useEffect(() => {
    return () => {
      stopGameTimers();
      clearTimeout(padTimerRef.current);
    };
  }, [stopGameTimers]);

  // Persist high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [score, highScore]);

  const spawnTick = useCallback(() => {
    setSlots(() => {
      const next = Array(GRID_SIZE).fill(null);
      const count = 2 + Math.floor(Math.random() * 2); // 2-3 active nodes at once
      const used = new Set();
      for (let i = 0; i < count; i++) {
        let idx = Math.floor(Math.random() * GRID_SIZE);
        while (used.has(idx)) {
          idx = (idx + 1) % GRID_SIZE;
        }
        used.add(idx);
        next[idx] = { ...pickNodeType(), id: Date.now() + i + Math.random() };
      }
      return next;
    });
  }, []);

  const startGame = () => {
    stopGameTimers();
    sfx.playClick();
    setScore(0);
    setCombo(1);
    setTimeLeft(ROUND_SECONDS);
    setIsPlaying(true);
    setGameMsg("INTERCEPTING LIVE TRAFFIC...");
    spawnTick();

    spawnTimerRef.current = setInterval(spawnTick, 850);
    countdownTimerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopGameTimers();
          setIsPlaying(false);
          setSlots(Array(GRID_SIZE).fill(null));
          setGameMsg("SHIFT COMPLETE! Check your score or run another shift.");
          sfx.playSuccess();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSlotClick = (idx) => {
    if (!isPlaying) return;
    const node = slots[idx];
    if (!node) return;

    // Clear clicked slot immediately
    setSlots((prev) => {
      const copy = [...prev];
      copy[idx] = null;
      return copy;
    });

    if (node.kind === "healthy") {
      sfx.playWarning();
      setCombo(1);
      setScore((s) => Math.max(0, s + node.points));
      setGameMsg("OOPS! You restarted a healthy 200 OK pod (-50 pts, combo reset).");
    } else if (node.kind === "bonus") {
      sfx.playSuccess();
      const gained = node.points * combo;
      setScore((s) => s + gained);
      setCombo((c) => Math.min(5, c + 1));
      setGameMsg(`ZERO-DAY PATCHED! +${gained} pts (Combo x${Math.min(5, combo + 1)})`);
    } else {
      sfx.playClick();
      const gained = node.points * combo;
      setScore((s) => s + gained);
      setCombo((c) => Math.min(5, c + 1));
      setGameMsg(`INTERCEPTED ${node.label}! +${gained} pts`);
    }
  };

  const spinOracle = () => {
    if (isSpinning) return;
    sfx.playClick();
    setIsSpinning(true);
    setTimeout(() => {
      const next = DEPLOY_VERDICTS[Math.floor(Math.random() * DEPLOY_VERDICTS.length)];
      setOracle(next);
      setIsSpinning(false);
      if (next.risk > 70) sfx.playWarning();
      else sfx.playSuccess();
    }, 380);
  };

  const triggerFakePanic = () => {
    sfx.playWarning();
    setPanicActive(true);
    setTimeout(() => {
      setPanicActive(false);
      sfx.playSuccess();
    }, 1400);
  };

  const playSynthPad = useCallback(
    (pad) => {
      setActivePad(pad.key);
      clearTimeout(padTimerRef.current);
      padTimerRef.current = setTimeout(() => setActivePad(null), 180);

      if (synthMuted || typeof window === "undefined") return;
      try {
        if (!synthCtxRef.current) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) synthCtxRef.current = new AudioCtx();
        }
        const ctx = synthCtxRef.current;
        if (!ctx) return;
        if (ctx.state === "suspended") ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = pad.type;
        osc.frequency.setValueAtTime(pad.freq, ctx.currentTime);
        if (pad.key === "8") {
          osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.16);
        }
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      } catch {
        // Silent audio fallback
      }
    },
    [synthMuted]
  );

  // Keyboard shortcuts 1-8 for Cyber Synth Matrix
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      const pad = SYNTH_PADS.find((p) => p.key === e.key);
      if (pad) playSynthPad(pad);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playSynthPad]);

  return (
    <PageShell
      eyebrow="99 // OFF-DUTY PLAYGROUND"
      title="Cyber DevOps Arcade"
      intro="Take a break from logs and pipelines — zap rogue packets, consult the Friday Deploy Oracle, or jam on the 8-pad Web Audio synth."
    >
      <section className="section" style={{ paddingTop: "10px" }}>
        <div className="container">
          {/* Quick Return Bar */}
          <div className="arcade-topbar">
            <MagneticButton>
              <Link to="/" className="btn btn-secondary" onClick={() => sfx.playClick()}>
                <ArrowLeft size={16} /> Back to Portfolio
              </Link>
            </MagneticButton>
            <div className="arcade-badge-strip">
              <span className="arcade-pill">
                <Trophy size={14} /> HIGH SCORE: <strong>{highScore}</strong>
              </span>
              <span className="arcade-pill">
                <Gamepad2 size={14} /> SANDBOX MODE: <strong>PLAYFUL</strong>
              </span>
            </div>
          </div>

          {/* ── MINI-GAME 1: PRODUCTION RACK DEFENSE ─────────────────── */}
          <div className="arcade-grid">
            <motion.div
              className="panel arcade-card arcade-card-wide"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="arcade-card-head">
                <div>
                  <span className="eyebrow">
                    <Bug size={13} /> MINI-GAME 01 // 30S SHIFT
                  </span>
                  <h2>Packet Interceptor</h2>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={startGame}
                >
                  {isPlaying ? <RotateCcw size={15} /> : <Zap size={15} />}
                  {isPlaying ? "Restart Shift" : "Start Shift"}
                </button>
              </div>

              <div className="arcade-hud-row">
                <div className="arcade-stat">
                  <span>SCORE</span>
                  <strong className="accent">{score}</strong>
                </div>
                <div className="arcade-stat">
                  <span>COMBO</span>
                  <strong>x{combo}</strong>
                </div>
                <div className="arcade-stat">
                  <span>TIMER</span>
                  <strong style={{ color: timeLeft <= 7 && isPlaying ? "var(--accent-primary)" : undefined }}>
                    {timeLeft}s
                  </strong>
                </div>
                <div className="arcade-stat">
                  <span>BEST</span>
                  <strong>{highScore}</strong>
                </div>
              </div>

              <p className="arcade-status-line" role="status">
                {gameMsg}
              </p>

              <div className="rack-grid" role="group" aria-label="Server rack game board">
                {slots.map((node, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={!isPlaying}
                    onClick={() => handleSlotClick(idx)}
                    className={`rack-node ${node ? `is-${node.kind}` : "is-idle"}`}
                    aria-label={node ? `${node.label} on node ${idx + 1}` : `Idle node ${idx + 1}`}
                  >
                    <span className="rack-node-id">NODE-{String(idx + 1).padStart(2, "0")}</span>
                    {node ? (
                      <span className="rack-node-payload">
                        {node.kind === "healthy" ? (
                          <ShieldCheck size={18} />
                        ) : node.kind === "bonus" ? (
                          <Sparkles size={18} />
                        ) : (
                          <Bug size={18} />
                        )}
                        <strong>{node.label}</strong>
                      </span>
                    ) : (
                      <span className="rack-node-idle-dot">STANDBY</span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* ── MINI-GAME 2: FRIDAY DEPLOY ORACLE ──────────────────── */}
            <motion.div
              className={`panel arcade-card ${panicActive ? "arcade-panic-shake" : ""}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              <div className="arcade-card-head">
                <div>
                  <span className="eyebrow">
                    <Dice5 size={13} /> MINI-GAME 02 // ORACLE
                  </span>
                  <h2>Deploy Roulette</h2>
                </div>
              </div>

              <div
                className="oracle-box"
                style={{ borderColor: oracle.color }}
              >
                <span className="oracle-status" style={{ color: oracle.color }}>
                  [{oracle.status}] // RISK {oracle.risk}%
                </span>
                <h3>{isSpinning ? "QUERYING CLUSTER..." : oracle.verdict}</h3>
                <p>{oracle.note}</p>

                <div className="oracle-meter-track">
                  <div
                    className="oracle-meter-fill"
                    style={{
                      background: oracle.color,
                      transform: `scaleX(${oracle.risk / 100})`,
                    }}
                  />
                </div>
              </div>

              <div className="arcade-btn-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={spinOracle}
                  disabled={isSpinning}
                >
                  <Dice5 size={16} /> {isSpinning ? "Rolling..." : "Should I Deploy?"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={triggerFakePanic}
                >
                  <AlertTriangle size={16} /> {panicActive ? "ALL GOOD!" : "Fake Prod Panic"}
                </button>
              </div>
            </motion.div>

            {/* ── MINI-GAME 3: 8-PAD CYBER SYNTH MATRIX ───────────────── */}
            <motion.div
              className="panel arcade-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14 }}
            >
              <div className="arcade-card-head">
                <div>
                  <span className="eyebrow">
                    <Flame size={13} /> MINI-GAME 03 // WEB AUDIO
                  </span>
                  <h2>Cyber Synth Pads</h2>
                </div>
                <button
                  type="button"
                  className="sfx-toggle-btn"
                  onClick={() => setSynthMuted((m) => !m)}
                  aria-label="Toggle synth audio"
                >
                  {synthMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  <span>{synthMuted ? "MUTED" : "AUDIO ON"}</span>
                </button>
              </div>

              <p className="muted" style={{ marginBottom: "14px" }}>
                Tap pads or press keys <kbd>1</kbd> – <kbd>8</kbd> to trigger Web Audio tones.
              </p>

              <div className="synth-grid">
                {SYNTH_PADS.map((pad) => (
                  <button
                    key={pad.key}
                    type="button"
                    onClick={() => playSynthPad(pad)}
                    className={`synth-pad ${activePad === pad.key ? "is-hit" : ""}`}
                  >
                    <span className="synth-pad-key">[{pad.key}]</span>
                    <strong>{pad.label}</strong>
                    <small>{pad.note}</small>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
