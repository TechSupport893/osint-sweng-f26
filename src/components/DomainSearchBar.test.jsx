import { DomainSearchBar } from "./DomainSearchBar.jsx";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";

describe("DomainSearchBar component", () => {
    it("renders the domain input field", () => {
        render(<DomainSearchBar handleSearch={() => {}} />);

        const input = screen.getByTestId("domain-input");
        expect(input).toBeInTheDocument();
    });
    it("renders the search button", () => {
        render(<DomainSearchBar handleSearch={() => {}} />);

        const button = screen.getByTestId("pressable-button");
        expect(button).toBeInTheDocument();
    });
    it("disables the search button when input is invalid", () => {
        render(<DomainSearchBar handleSearch={() => {}} />);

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
        render(<DomainSearchBar handleSearch={mockSearch} />);

        const input = screen.getByTestId("domain-input");
        await act(async () => {
            fireEvent.change(input, { target: { value: "example.com" } });
            fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
        });

        expect(mockSearch).toHaveBeenCalledWith("example.com");
    });
});