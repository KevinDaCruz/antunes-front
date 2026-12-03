import {
  getCategoryIllustration,
  getCategoryStyle,
} from "../constants/categories";
import { hasRealPhoto, isCatalogPhoto } from "../utils/productPhoto";

function ProductVisual({
  product,
  className = "",
  illustrationClassName = "",
  photoClassName = "",
  sizes = "(min-width: 1280px) 300px, (min-width: 768px) 30vw, 45vw",
  priority = false,
  children,
}) {
  const { tint } = getCategoryStyle(product.category);
  const catalogPhoto = isCatalogPhoto(product.imageUrl);

  return (
    <div className={`relative ${tint} ${className}`}>
      {hasRealPhoto(product.imageUrl) ? (
        <img
          src={product.imageUrl}
          srcSet={
            catalogPhoto
              ? `${product.imageUrl.replace(".webp", "-400.webp")} 400w, ${product.imageUrl} 800w`
              : undefined
          }
          sizes={catalogPhoto ? sizes : undefined}
          alt={product.name}
          width="800"
          height="800"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          // Photo détourée : posée sur la couleur de la catégorie, sans
          // recadrage. Photo d'un vendeur : remplit tout le cadre.
          className={`absolute inset-0 size-full ${
            catalogPhoto ? "object-contain p-[4%]" : "object-cover"
          } ${photoClassName}`}
        />
      ) : (
        <img
          src={getCategoryIllustration(product.category)}
          alt=""
          width="200"
          height="200"
          className={`absolute inset-0 m-auto size-[70%] ${illustrationClassName}`}
        />
      )}
      {children}
    </div>
  );
}

export default ProductVisual;
