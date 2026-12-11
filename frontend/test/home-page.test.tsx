import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Home from "@/app/page";

// SearchBar calls useRouter(), which needs the App Router mounted; stub it for a unit render.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
}));

// Next's bundler turns image imports into { src, width, height }; Vite gives a bare URL string.
vi.mock("@/assets/pharmacist.jpg", () => ({
  default: { src: "/pharmacist.jpg", width: 1024, height: 1152 },
}));

describe("Home page", () => {
  it("renders the hero heading and the search form", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
      "Know where your medicine is",
    );
    expect(screen.getByRole("search")).toBeTruthy();
  });

  it("links popular medicines to the search page with their query", () => {
    render(<Home />);

    const link = screen.getByRole("link", { name: "Panadol" });
    expect(link.getAttribute("href")).toBe("/search?q=Panadol&area=Ikeja");
  });
});
