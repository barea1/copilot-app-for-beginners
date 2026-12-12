import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App, { filterBooks, type BookFiltersState } from "../App";
import { books } from "../data/books";

const defaultFilters: BookFiltersState = {
  searchTerm: "",
  selectedGenre: "all",
  readingStatus: "all"
};

describe("filterBooks", () => {
  it("matches title and author searches without depending on letter case", () => {
    const results = filterBooks(books, {
      ...defaultFilters,
      searchTerm: "hobbit"
    });

    expect(results.map((book) => book.title)).toEqual(["The Hobbit"]);
  });

  it("filters by genre and reading status together", () => {
    const results = filterBooks(books, {
      ...defaultFilters,
      selectedGenre: "Fantasy",
      readingStatus: "unread"
    });

    expect(results.map((book) => book.title)).toEqual(["The Night Circus"]);
  });
});

describe("clear filters", () => {
  it("shows the button only when an effective filter is active", async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByRole<HTMLInputElement>("searchbox", { name: "Search" });
    const genre = screen.getByRole<HTMLSelectElement>("combobox", { name: "Genre" });
    const status = screen.getByRole<HTMLSelectElement>("combobox", { name: "Status" });
    const clearButton = () => screen.queryByRole("button", { name: "Limpiar filtros" });

    expect(clearButton()).toBeNull();
    await user.type(search, "   ");
    expect(clearButton()).toBeNull();
    await user.clear(search);

    await user.type(search, "hobbit");
    expect(clearButton()).toBeTruthy();
    await user.click(clearButton()!);
    expect(clearButton()).toBeNull();

    await user.selectOptions(genre, "Fantasy");
    expect(clearButton()).toBeTruthy();
    await user.click(clearButton()!);
    expect(clearButton()).toBeNull();

    await user.selectOptions(status, "unread");
    expect(clearButton()).toBeTruthy();
  });

  it("resets search, genre, and reading status together", async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByRole<HTMLInputElement>("searchbox", { name: "Search" });
    const genre = screen.getByRole<HTMLSelectElement>("combobox", { name: "Genre" });
    const status = screen.getByRole<HTMLSelectElement>("combobox", { name: "Status" });

    await user.type(search, "no matching book");
    await user.selectOptions(genre, "Fantasy");
    await user.selectOptions(status, "unread");
    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    expect(search.value).toBe("");
    expect(genre.value).toBe("all");
    expect(status.value).toBe("all");
    expect(screen.queryByRole("button", { name: "Limpiar filtros" })).toBeNull();
    expect(screen.getByRole("heading", { name: "12 books shown" })).toBeTruthy();
    expect(screen.getByLabelText("Total: 12")).toBeTruthy();
  });
});

describe("active filter count", () => {
  it("counts each filter separately and ignores whitespace-only search", async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByRole<HTMLInputElement>("searchbox", { name: "Search" });
    const genre = screen.getByRole<HTMLSelectElement>("combobox", { name: "Genre" });
    const status = screen.getByRole<HTMLSelectElement>("combobox", { name: "Status" });
    const count = (value: string) => screen.queryByText(value);

    expect(count("1 filtro activo")).toBeNull();
    await user.type(search, "   ");
    expect(count("1 filtro activo")).toBeNull();

    await user.clear(search);
    await user.type(search, "hobbit");
    expect(count("1 filtro activo")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await user.selectOptions(genre, "Fantasy");
    expect(count("1 filtro activo")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await user.selectOptions(status, "unread");
    expect(count("1 filtro activo")).toBeTruthy();
  });

  it("counts combined filters and hides the indicator after clearing", async () => {
    const user = userEvent.setup();
    render(<App />);

    const search = screen.getByRole<HTMLInputElement>("searchbox", { name: "Search" });
    const genre = screen.getByRole<HTMLSelectElement>("combobox", { name: "Genre" });
    const status = screen.getByRole<HTMLSelectElement>("combobox", { name: "Status" });

    await user.type(search, "hobbit");
    await user.selectOptions(genre, "Fantasy");
    expect(screen.getByText("2 filtros activos")).toBeTruthy();

    await user.selectOptions(status, "unread");
    expect(screen.getByText("3 filtros activos")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(screen.queryByText("1 filtro activo")).toBeNull();
    expect(screen.queryByText("2 filtros activos")).toBeNull();
    expect(screen.queryByText("3 filtros activos")).toBeNull();
  });
});
