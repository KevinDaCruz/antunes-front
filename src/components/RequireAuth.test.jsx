import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { useLocation } from "react-router-dom";
import RequireAuth from "./RequireAuth";

// Affiche la page d'origine transmise à la connexion.
function LoginProbe() {
  const location = useLocation();
  return <div>Page de connexion depuis {location.state?.from?.pathname}</div>;
}
import { createApiMock } from "../test/mockApi";
import { DEMO_USER, FAKE_TOKEN } from "../test/fixtures";

function renderProtectedRouter(initialPath = "/protected") {
  const router = createMemoryRouter(
    [
      {
        element: <RequireAuth />,
        children: [{ path: "/protected", element: <div>Contenu protégé</div> }],
      },
      { path: "/login", element: <LoginProbe /> },
    ],
    { initialEntries: [initialPath] },
  );

  return render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>,
  );
}

describe("RequireAuth", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("redirects a logged-out visitor to /login", () => {
    window.localStorage.clear();
    globalThis.fetch = createApiMock([]);

    renderProtectedRouter();

    expect(
      screen.getByText("Page de connexion depuis /protected"),
    ).toBeInTheDocument();
  });

  it("lets an authenticated user through", async () => {
    window.localStorage.setItem(
      "antunes-auth",
      JSON.stringify({ token: FAKE_TOKEN, user: DEMO_USER }),
    );
    globalThis.fetch = createApiMock([
      {
        method: "GET",
        pattern: /^\/auth\/me$/,
        handler: () => ({ status: 200, json: { user: DEMO_USER } }),
      },
    ]);

    renderProtectedRouter();

    expect(await screen.findByText("Contenu protégé")).toBeInTheDocument();
  });
});
