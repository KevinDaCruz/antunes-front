import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ProductVisual from "./ProductVisual";

const PRODUCT = { name: "Raspberry Pi 4 Model B", category: "Composants" };

describe("ProductVisual", () => {
  it("serves a catalog photo in two sizes, without cropping it", () => {
    render(
      <ProductVisual
        product={{ ...PRODUCT, imageUrl: "/products/raspberry-pi-4.webp" }}
      />,
    );

    const photo = screen.getByRole("img", { name: PRODUCT.name });
    expect(photo).toHaveAttribute(
      "srcset",
      "/products/raspberry-pi-4-400.webp 400w, /products/raspberry-pi-4.webp 800w",
    );
    expect(photo).toHaveClass("object-contain");
    expect(photo).toHaveAttribute("loading", "lazy");
  });

  it("fills the frame with a seller's photo", () => {
    render(
      <ProductVisual
        product={{ ...PRODUCT, imageUrl: "https://cdn.test/photo.jpg" }}
        priority
      />,
    );

    const photo = screen.getByRole("img", { name: PRODUCT.name });
    expect(photo).not.toHaveAttribute("srcset");
    expect(photo).toHaveClass("object-cover");
    expect(photo).toHaveAttribute("loading", "eager");
  });

  it("falls back to the category illustration for a placeholder", () => {
    const { container } = render(
      <ProductVisual
        product={{ ...PRODUCT, imageUrl: "https://placehold.co/600x600.png" }}
      />,
    );

    expect(screen.queryByRole("img", { name: PRODUCT.name })).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "/illustrations/composants.svg",
    );
  });
});
