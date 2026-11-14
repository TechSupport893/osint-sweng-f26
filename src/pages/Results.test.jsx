import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter, useNavigate } from "react-router";
import Results from "./Results";

vi.mock("@react-pdf/renderer", () => ({
  Document: ({ children }) => <div>{children}</div>,
  Page: ({ children }) => <div>{children}</div>,
  Text: ({ children }) => <span>{children}</span>,
  View: ({ children }) => <div>{children}</div>,

  PDFViewer: ({ children }) => (
    <div data-testid="pdf-viewer">
      {children}
    </div>
  ),

  StyleSheet: {
    create: (styles) => styles,
  },

  Font: {
    registerHyphenationCallback: vi.fn(),
  },
}));

describe("Results Integration Tests", () => {

  it("renders the title", () => {

    render(
      <MemoryRouter>
        <Results />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Results Report", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the PDFViewer", () => {
    render(
      <MemoryRouter>
        <Results />
      </MemoryRouter>
    );

    expect(
      screen.getByTestId("pdf-viewer")
    ).toBeInTheDocument();
  });

});
