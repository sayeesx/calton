export const PRODUCT_IMAGE_BY_SLUG: Record<string, string> = {
  "indian-black-pepper": "/images/product-black-pepper.jpg",
  "kerala-green-cardamom": "/images/product-cardamom.jpg",
  "desiccated-coconut": "/images/product-coconut.jpg",
  "indian-cashew-kernels": "/images/product-cashew.jpg",
  "coorg-arabica-coffee-beans": "/images/product-coffee.jpg",
  "channapatna-wooden-toys": "/images/product-wooden-toys.jpg",
  "aged-1121-basmati-rice": "/images/product-basmati-rice.jpg",
  "alleppey-finger-turmeric": "/images/product-turmeric.jpg",
};

export const PRODUCT_IMAGE_BY_CATEGORY: Record<string, string> = {
  spices: "/images/product-black-pepper.jpg",
  "coconut-products": "/images/product-coconut.jpg",
  cashew: "/images/product-cashew.jpg",
  "coffee-tea": "/images/product-coffee.jpg",
  "wooden-toys-crafts": "/images/product-wooden-toys.jpg",
  "grains-pulses": "/images/product-basmati-rice.jpg",
};

export function getProductImage(slug: string, categorySlug?: string | null): string {
  return (
    PRODUCT_IMAGE_BY_SLUG[slug] ||
    (categorySlug ? PRODUCT_IMAGE_BY_CATEGORY[categorySlug] : undefined) ||
    "/images/product-black-pepper.jpg"
  );
}
