import { beforeEach, describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { ProductsProvider } from "../context/ProductsContext";
import Login from "./Login";
import { createApiMock } from "../test/mockApi";
import { DEMO_USER, FAKE_TOKEN } from "../test/fixtures";

const listProductsRoute = {
  method: "GET",
  pattern: /^\/products$/,
  handler: () => ({ status: 200, json: { products: [] } }),
};

function renderLoginRouter(initialEntry = "/login") {
  const router = createMemoryRouter(
    [
      { path: "/login", element: <Login /> },
      { path: "/account", element: <div>Espace compte</div> },
      { path: "/sell", element: <div>Formulaire de dépôt</div> },
    ],
    { initialEntries: [initialEntry] },
  );

  return render(
    <AuthProvider>
      <ProductsProvider>
        <RouterProvider router={router} />
      </ProductsProvider>
    </AuthProvider>,
  );
}

describe("Login", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows the backend's error when the credentials are refused", async () => {
    globalThis.fetch = createApiMock([
      listProductsRoute,
      {
        method: "POST",
        pattern: /^\/auth\/login$/,
        handler: () => ({
          status: 401,
          json: { error: { message: "Identifiants invalides." } },
        }),
      },
    ]);
    const user = userEvent.setup();
    renderLoginRouter();

    await user.type(
      screen.getByLabelText("Adresse e-mail"),
      "kevin@example.com",
    );
    await user.type(screen.getByLabelText("Mot de passe"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(
      await screen.findByText("Identifiants invalides."),
    ).toBeInTheDocument();
  });

  it("redirects to /account after a successful login", async () => {
    globalThis.fetch = createApiMock([
      listProductsRoute,
      {
        method: "POST",
        pattern: /^\/auth\/login$/,
        handler: () => ({
          status: 200,
          json: { user: DEMO_USER, token: FAKE_TOKEN },
        }),
      },
    ]);
    const user = userEvent.setup();
    renderLoginRouter();

    await user.type(
      screen.getByLabelText("Adresse e-mail"),
      "kevin@example.com",
    );
    await user.type(screen.getByLabelText("Mot de passe"), "azerty123");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("Espace compte")).toBeInTheDocument();
  });

  it("shows a success message when redirected here with one (e.g. after a password reset)", () => {
    globalThis.fetch = createApiMock([listProductsRoute]);
    renderLoginRouter({
      pathname: "/login",
      state: {
        message:
          "Ton mot de passe a bien été réinitialisé. Tu peux te reconnecter.",
      },
    });

    expect(
      screen.getByText(
        "Ton mot de passe a bien été réinitialisé. Tu peux te reconnecter.",
      ),
    ).toBeInTheDocument();
  });

  it("explains why the visitor must log in, then takes him back", async () => {
    globalThis.fetch = createApiMock([
      listProductsRoute,
      {
        method: "POST",
        pattern: /^\/auth\/login$/,
        handler: () => ({
          status: 200,
          json: { user: DEMO_USER, token: FAKE_TOKEN },
        }),
      },
    ]);
    const user = userEvent.setup();
    renderLoginRouter({
      pathname: "/login",
      state: { from: { pathname: "/sell" } },
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Pour vendre un article, connecte-toi à ton compte.",
    );
    expect(
      screen.getByRole("link", { name: "Inscris-toi gratuitement" }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("Adresse e-mail"),
      "kevin@example.com",
    );
    await user.type(screen.getByLabelText("Mot de passe"), "azerty123");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("Formulaire de dépôt")).toBeInTheDocument();
  });

  it("shows no explanation when the visitor came on his own", () => {
    globalThis.fetch = createApiMock([listProductsRoute]);
    renderLoginRouter();

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
