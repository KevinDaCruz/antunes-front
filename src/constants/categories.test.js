import { describe, expect, it } from "vitest";
import { CATEGORY_STYLES, getCategoryPhoto } from "./categories";

describe("getCategoryPhoto", () => {
  it("illustrates each category with a real product photo", () => {
    for (const category of Object.keys(CATEGORY_STYLES)) {
      expect(getCategoryPhoto(category)).toMatch(
        /^\/products\/[a-z0-9-]+-400\.webp$/,
      );
    }
    expect(getCategoryPhoto("Consoles")).toBe("/products/switch-oled-400.webp");
  });

  it("falls back to the illustration for an unknown category", () => {
    expect(getCategoryPhoto("Inconnue")).toBe("/illustrations/accessoires.svg");
  });
});
