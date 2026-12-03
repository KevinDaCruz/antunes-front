// Chaque catégorie a une couleur de fond et une illustration, reprises sur
// les cartes d'annonces et la messagerie. `photo` désigne l'annonce de
// démonstration dont la photo détourée illustre la tuile de l'accueil.
export const CATEGORY_STYLES = {
  Smartphones: { slug: "smartphones", tint: "bg-yellow", photo: "iphone-14" },
  "PC portables": {
    slug: "pc-portables",
    tint: "bg-sky",
    photo: "macbook-air-m1",
  },
  "PC fixes": { slug: "pc-fixes", tint: "bg-mint", photo: "imac-24-m1" },
  Composants: { slug: "composants", tint: "bg-lilac", photo: "raspberry-pi-4" },
  "Cartes graphiques": {
    slug: "cartes-graphiques",
    tint: "bg-peach",
    photo: "msi-rtx-2070-super",
  },
  Consoles: { slug: "consoles", tint: "bg-mint", photo: "switch-oled" },
  "Jeux vidéo": {
    slug: "jeux-video",
    tint: "bg-sky",
    photo: "lot-pokemon-rbj",
  },
  Manettes: { slug: "manettes", tint: "bg-yellow", photo: "dualsense" },
  "SSD & stockage": {
    slug: "ssd-stockage",
    tint: "bg-lilac",
    photo: "crucial-mx500",
  },
  "Réseau & Wi-Fi": {
    slug: "reseau-wifi",
    tint: "bg-peach",
    photo: "tp-link-archer-ax55",
  },
  Audio: { slug: "audio", tint: "bg-pink-light", photo: "sony-wh-1000xm3" },
  Accessoires: {
    slug: "accessoires",
    tint: "bg-mint",
    photo: "apple-watch-series-7",
  },
};

const DEFAULT_STYLE = { slug: "accessoires", tint: "bg-cream-deep" };

export function getCategoryStyle(category) {
  return CATEGORY_STYLES[category] ?? DEFAULT_STYLE;
}

export function getCategoryIllustration(category) {
  return `/illustrations/${getCategoryStyle(category).slug}.svg`;
}

export function getCategoryPhoto(category) {
  const { photo } = getCategoryStyle(category);
  return photo
    ? `/products/${photo}-400.webp`
    : getCategoryIllustration(category);
}

// Pastille d'état : fond noir pour ressortir sur toutes les couleurs de
// catégorie, et un point de couleur qui distingue les états entre eux.
export const CONDITION_STYLES = {
  Neuf: "bg-mint",
  Reconditionné: "bg-sky",
  "Bon état": "bg-yellow",
  Occasion: "bg-peach",
};
