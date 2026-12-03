// Explique au visiteur pourquoi il arrive sur la connexion (ou l'inscription)
// au lieu de la page ou de l'action demandée. Les pages réservées sont
// reconnues à leur adresse ; les actions sur une annonce (acheter, contacter,
// mettre en favori) passent une raison explicite dans l'état de navigation.
const REASONS = {
  sell: {
    action: "vendre un article",
    then: "Tu arriveras ensuite directement sur le formulaire de dépôt.",
  },
  edit: {
    action: "modifier ton annonce",
    then: "Tu reviendras ensuite sur le formulaire.",
  },
  favorites: { action: "retrouver tes favoris" },
  messages: { action: "lire et envoyer des messages" },
  account: { action: "accéder à ton espace membre" },
  payment: { action: "voir le suivi de ton paiement" },
  buy: {
    action: "acheter cet article",
    then: "Tu reviendras ensuite directement sur l'annonce.",
  },
  contact: {
    action: "contacter le vendeur",
    then: "Tu reviendras ensuite directement sur l'annonce.",
  },
  favorite: {
    action: "ajouter un article à tes favoris",
    then: "Tu reviendras ensuite sur la page où tu étais.",
  },
  restricted: { action: "accéder à cette page" },
};

const PAGE_REASONS = [
  [/^\/sell\/.+/, "edit"],
  [/^\/sell\/?$/, "sell"],
  [/^\/favorites/, "favorites"],
  [/^\/messages/, "messages"],
  [/^\/account/, "account"],
  [/^\/payment-/, "payment"],
];

function findReason(navigationState) {
  if (navigationState?.reason && REASONS[navigationState.reason]) {
    return REASONS[navigationState.reason];
  }

  const pathname = navigationState?.from?.pathname;

  if (!pathname) {
    return null;
  }

  const match = PAGE_REASONS.find(([pattern]) => pattern.test(pathname));
  return REASONS[match ? match[1] : "restricted"];
}

// Message affiché sur la page de connexion, ou null si le visiteur y est
// venu de lui-même (bouton « Se connecter »).
export function getLoginReason(navigationState) {
  const reason = findReason(navigationState);

  if (!reason) {
    return null;
  }

  return [`Pour ${reason.action}, connecte-toi à ton compte.`, reason.then]
    .filter(Boolean)
    .join(" ");
}

// Variante pour la page d'inscription, quand le visiteur n'a pas de compte.
export function getSignupReason(navigationState) {
  const reason = findReason(navigationState);

  if (!reason) {
    return null;
  }

  return [`Crée ton compte gratuitement pour ${reason.action}.`, reason.then]
    .filter(Boolean)
    .join(" ");
}

// Adresse complète (avec les filtres éventuels) où ramener le visiteur.
export function getReturnPath(navigationState, fallback) {
  const from = navigationState?.from;

  if (!from?.pathname) {
    return fallback;
  }

  return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
}
