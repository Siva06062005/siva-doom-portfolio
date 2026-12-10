import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach } from "vitest";
import { ThemeProvider } from "../../context/ThemeContext";
import Navbar from "../Navbar";
import CertificateShowcaseCard from "../CertificateShowcaseCard";
import ProjectCard from "../ProjectCard";
import { certificates } from "../../data/certificates";
import { projects } from "../../data/projects";

describe("OFF SVG interactive mode", () => {
  beforeEach(() => {
    localStorage.clear();
    global.IntersectionObserver = class IntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  it("toggles OFF SVG mode in Navbar and replaces SVG card images with interactive panels", () => {
    const svgProject = projects.find((p) => p.image.endsWith(".svg"));
    const cert = certificates[0];

    render(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar />
          <ProjectCard project={svgProject} index={0} onInspect={() => {}} />
          <CertificateShowcaseCard certificate={cert} index={0} onInspect={() => {}} />
        </MemoryRouter>
      </ThemeProvider>
    );

    // Initially SVG images are rendered
    expect(screen.getByAltText(`${svgProject.title} preview`)).toBeInTheDocument();
    expect(screen.getByAltText(`${cert.title} certificate preview`)).toBeInTheDocument();

    // Click OFF SVG button
    const offSvgBtn = screen.getByRole("button", { name: /toggle off svg mode/i });
    fireEvent.click(offSvgBtn);

    expect(offSvgBtn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByAltText(`${svgProject.title} preview`)).toBeNull();
    expect(screen.queryByAltText(`${cert.title} certificate preview`)).toBeNull();

    // Interactive panels appear instead
    expect(screen.getByRole("tab", { name: /pipeline/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /verify id/i })).toBeInTheDocument();

    // Switch interactive tabs on both cards
    fireEvent.click(screen.getByRole("tab", { name: /pipeline/i }));
    fireEvent.click(screen.getByRole("tab", { name: /verify id/i }));
    expect(screen.getByText(/CRYPTOGRAPHIC RECORD/i)).toBeInTheDocument();
    expect(screen.getAllByText(cert.code).length).toBeGreaterThan(1);
  });
});
