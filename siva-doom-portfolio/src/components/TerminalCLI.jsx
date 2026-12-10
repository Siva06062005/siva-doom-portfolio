import { lazy, Suspense } from "react";

const CyberTerminalWorkstation = lazy(() => import("./CyberTerminalWorkstation"));

/**
 * TerminalCLI — Lazy-loaded wrapper for 0x_KERNEL_PANIC Cyber Terminal Workstation
 */
export default function TerminalCLI(props) {
  return (
    <Suspense
      fallback={
        <div
          className="panel"
          style={{
            padding: "40px 24px",
            textAlign: "center",
            fontFamily: "var(--font-mono)",
            fontSize: "0.85rem",
            color: "var(--accent-secondary)",
          }}
        >
          [INITIALIZING 0x_KERNEL_PANIC WORKSTATION...]
        </div>
      }
    >
      <CyberTerminalWorkstation {...props} />
    </Suspense>
  );
}

export { CyberTerminalWorkstation };
