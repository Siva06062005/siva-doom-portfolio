import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach } from "vitest";
import App from "../../App";
import Arcade from "../../pages/Arcade";
import NotFound from "../../pages/NotFound";
import { ThemeProvider } from "../../context/ThemeContext";

describe("404 NotFound & Playful Arcade pages", () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    global.IntersectionObserver = class IntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it("renders 404 page on unknown routes via App router", async () => {
    render(
      <MemoryRouter initialEntries={["/this-route-does-not-exist"]}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText(/TRANSMISSION DEAD END/i)).toBeInTheDocument();
    expect(screen.getByText(/\/this-route-does-not-exist/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Play in Arcade/i })).toBeInTheDocument();
  });

  it("runs diagnostic quip on 404 page", () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={["/lost-pod"]}>
          <NotFound />
        </MemoryRouter>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Run Diagnostic/i }));
    expect(screen.getByRole("status").textContent).toMatch(/404 SECTOR_NOT_FOUND —/i);
  });

  it("renders playful Arcade page and interacts with game, oracle, and synth pads", () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={["/arcade"]}>
          <Arcade />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByText(/Cyber DevOps Arcade/i)).toBeInTheDocument();
    expect(screen.getByText(/Packet Interceptor/i)).toBeInTheDocument();
    expect(screen.getByText(/Deploy Roulette/i)).toBeInTheDocument();
    expect(screen.getByText(/Cyber Synth Pads/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Start Shift/i }));
    expect(screen.getByRole("status").textContent).toMatch(/INTERCEPTING LIVE TRAFFIC/i);

    fireEvent.click(screen.getByRole("button", { name: /Should I Deploy\?/i }));
    expect(screen.getByText(/QUERYING CLUSTER/i)).toBeInTheDocument();
  });
});
