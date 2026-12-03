import { describe, expect, it } from "vitest";
import { getLoginReason, getReturnPath, getSignupReason } from "./loginReason";

describe("getLoginReason", () => {
  it("says nothing when the visitor opened the login page himself", () => {
    expect(getLoginReason(null)).toBeNull();
    expect(getLoginReason({ message: "Mot de passe réinitialisé" })).toBeNull();
  });

  it("explains every page reserved to members", () => {
    const reasonFor = (pathname) => getLoginReason({ from: { pathname } });

    expect(reasonFor("/sell")).toBe(
      "Pour vendre un article, connecte-toi à ton compte. Tu arriveras ensuite directement sur le formulaire de dépôt.",
    );
    expect(reasonFor("/sell/abc123")).toMatch(/^Pour modifier ton annonce/);
    expect(reasonFor("/favorites")).toBe(
      "Pour retrouver tes favoris, connecte-toi à ton compte.",
    );
    expect(reasonFor("/messages")).toMatch(
      /^Pour lire et envoyer des messages/,
    );
    expect(reasonFor("/account")).toMatch(/^Pour accéder à ton espace membre/);
    expect(reasonFor("/payment-success")).toMatch(/suivi de ton paiement/);
    expect(reasonFor("/nouvelle-page")).toMatch(/^Pour accéder à cette page/);
  });

  it("explains the actions on a listing", () => {
    const from = { pathname: "/product/42" };

    expect(getLoginReason({ from, reason: "buy" })).toBe(
      "Pour acheter cet article, connecte-toi à ton compte. Tu reviendras ensuite directement sur l'annonce.",
    );
    expect(getLoginReason({ from, reason: "contact" })).toMatch(
      /^Pour contacter le vendeur/,
    );
    expect(getLoginReason({ from, reason: "favorite" })).toMatch(
      /^Pour ajouter un article à tes favoris/,
    );
  });
});

describe("getSignupReason", () => {
  it("invites the visitor to create an account instead", () => {
    expect(getSignupReason({ from: { pathname: "/sell" } })).toBe(
      "Crée ton compte gratuitement pour vendre un article. Tu arriveras ensuite directement sur le formulaire de dépôt.",
    );
    expect(getSignupReason(undefined)).toBeNull();
  });
});

describe("getReturnPath", () => {
  it("keeps the filters of the page the visitor came from", () => {
    expect(
      getReturnPath(
        { from: { pathname: "/catalog", search: "?condition=Neuf" } },
        "/account",
      ),
    ).toBe("/catalog?condition=Neuf");
    expect(getReturnPath(undefined, "/account")).toBe("/account");
  });
});
