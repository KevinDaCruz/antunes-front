// Les images de démonstration (placehold.co) sont remplacées par
// l'illustration de la catégorie, en attendant les photos des vendeurs.
export function hasRealPhoto(imageUrl) {
  return Boolean(imageUrl) && !imageUrl.includes("placehold.co");
}

// Photos du catalogue de démonstration, détourées et servies par le site
// en deux tailles : /products/<slug>.webp (800 px) et <slug>-400.webp.
const CATALOG_PHOTO = /^\/products\/[a-z0-9-]+\.webp$/;

export function isCatalogPhoto(imageUrl) {
  return CATALOG_PHOTO.test(imageUrl ?? "");
}
