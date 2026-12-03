import { beforeEach, describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, screen } from "../test/test-utils";
import Catalog from "./Catalog";
import { createApiMock } from "../test/mockApi";
import { DEMO_PRODUCTS } from "../test/fixtures";

const listProductsRoute = {
  method: "GET",
  pattern: /^\/products$/,
  handler: () => ({ status: 200, json: { products: DEMO_PRODUCTS } }),
};

describe("Catalog", () => {
  beforeEach(() => {
    window.localStorage.clear();
    globalThis.fetch = createApiMock([listProductsRoute]);
  });

  it("shows every product by default", async () => {
    renderWithProviders(<Catalog />);

    expect(await screen.findByText(/4 annonces/i)).toBeInTheDocument();
  });

  it("filters by category when a category tag is clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Catalog />);
    await screen.findByText(/4 annonces/i);

    const categoryButtons = screen.getAllByRole("button", {
      name: "Consoles",
    });
    await user.click(categoryButtons[0]);

    expect(await screen.findByText(/1 annonce\b/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Console Sony PS5 Slim" }),
    ).toBeInTheDocument();
  });

  it("prefills the category filter from the URL search params", async () => {
    renderWithProviders(<Catalog />, {
      route: "/catalog?category=Smartphones",
    });

    expect(await screen.findByText(/1 annonce\b/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "iPhone 15 Pro" }),
    ).toBeInTheDocument();
  });

  it("shows an empty state when no product matches", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Catalog />);
    await screen.findByText(/4 annonces/i);

    await user.click(screen.getByLabelText("État"));
    await user.click(screen.getByRole("option", { name: "Occasion" }));

    expect(
      screen.getByText("Aucune annonce ne correspond"),
    ).toBeInTheDocument();
  });

  it("resets every filter when clicking Réinitialiser", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Catalog />, { route: "/catalog?category=Consoles" });

    expect(await screen.findByText(/1 annonce\b/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Réinitialiser" }));

    expect(await screen.findByText(/4 annonces/i)).toBeInTheDocument();
  });

  it("shows 24 listings first, then the next ones on demand", async () => {
    const manyProducts = Array.from({ length: 30 }, (_, index) => ({
      ...DEMO_PRODUCTS[1],
      _id: `bulk-${index}`,
      name: `Annonce ${index + 1}`,
    }));
    globalThis.fetch = createApiMock([
      {
        ...listProductsRoute,
        handler: () => ({ status: 200, json: { products: manyProducts } }),
      },
    ]);
    const user = userEvent.setup();
    renderWithProviders(<Catalog />);

    expect(await screen.findByText(/30 annonces/i)).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(24);
    expect(
      screen.getByText("24 annonces affichées sur 30"),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Afficher plus d'annonces" }),
    );

    expect(screen.getAllByRole("article")).toHaveLength(30);
    expect(
      screen.queryByRole("button", { name: "Afficher plus d'annonces" }),
    ).toBeNull();
  });
});
