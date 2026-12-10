import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach } from "vitest";
import App from "../../App";
import { getProjects, getProjectById } from "../../data/portfolio";
import { sfx } from "../../utils/sfx";

describe("Portfolio smoke & data accessors", () => {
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

  it("resolves portfolio project accessors without ReferenceError", () => {
    const all = getProjects();
    expect(all.length).toBeGreaterThan(0);
    const first = getProjectById(all[0].id);
    expect(first).toEqual(all[0]);
  });

  it("exposes sfx.playSuccess safely", () => {
    expect(typeof sfx.playSuccess).toBe("function");
    expect(() => sfx.playSuccess()).not.toThrow();
  });

  it("renders the portfolio shell and hero section", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/SYSTEM ONLINE/i)).toBeInTheDocument();
    expect(screen.getByText(/FEATURED BUILDS/i)).toBeInTheDocument();
  });
});
