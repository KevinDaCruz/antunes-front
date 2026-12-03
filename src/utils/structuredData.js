// Données structurées schema.org d'une annonce, lues par les moteurs de
// recherche pour afficher le prix et la disponibilité dans les résultats.
const CONDITIONS = {
  Neuf: "https://schema.org/NewCondition",
  Reconditionné: "https://schema.org/RefurbishedCondition",
};

// Les moteurs de recherche attendent une adresse d'image absolue. En cas
// d'adresse inattendue, on garde la valeur telle quelle plutôt que de
// faire échouer l'affichage de la fiche produit.
function toAbsoluteUrl(path, base) {
  if (!path) {
    return undefined;
  }

  try {
    return new URL(path, base).href;
  } catch {
    return path;
  }
}

export function buildProductStructuredData(product, url) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    description: product.description,
    image: toAbsoluteUrl(product.imageUrl, url),
    offers: {
      "@type": "Offer",
      url,
      price: product.price,
      priceCurrency: "EUR",
      itemCondition:
        CONDITIONS[product.condition] ?? "https://schema.org/UsedCondition",
      availability:
        {
          sold: "https://schema.org/SoldOut",
          withdrawn: "https://schema.org/Discontinued",
        }[product.status] ?? "https://schema.org/InStock",
    },
  };
}
