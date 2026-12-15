import { DomainSearchBar } from "./DomainSearchBar.jsx";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { vi, describe, it, expect } from "vitest";

const renderDomainSearchBar = (handleSearch) =>
    render(
        <MemoryRouter>
            <DomainSearchBar handleSearch={handleSearch} />
        </MemoryRouter>
    );

describe("DomainSearchBar component", () => {
    it("renders the domain input field", () => {
        renderDomainSearchBar(() => {});

        const input = screen.getByTestId("domain-input");
        expect(input).toBeInTheDocument();
    });
    it("renders the search button", () => {
        renderDomainSearchBar(() => {});

        const button = screen.getByTestId("pressable-button");
        expect(button).toBeInTheDocument();
    });
    it("disables the search button when input is invalid", () => {
        renderDomainSearchBar(() => {});

        const button = screen.getByTestId("pressable-button");
        const input = screen.getByTestId("domain-input");

        fireEvent.change(input, { target: { value: "" } });
        expect(button).toBeDisabled();

        fireEvent.change(input, { target: { value: "invalid domain" } });
        expect(button).toBeDisabled();

        fireEvent.change(input, { target: { value: "example.com" } });
        expect(button).not.toBeDisabled();
    });
    it("calls handleSearch with the input value when Enter is pressed", async () => {
        const mockSearch = vi.fn();
        renderDomainSearchBar(mockSearch);

        const input = screen.getByTestId("domain-input");
        await act(async () => {
            fireEvent.change(input, { target: { value: "example.com" } });
            fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
        });

        expect(mockSearch).toHaveBeenCalledWith("example.com");
    });
});