export type CookieProduct = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: "Signature" | "Indulgent" | "Seasonal";
  imageClass: string;
  imageAlt: string;
  featured: boolean;
};

export const products: CookieProduct[] = [
  {
    slug: "demo-cookie-one",
    name: "Demo Cookie One",
    shortDescription: "A placeholder for a future signature cookie.",
    description: "This is sample catalogue copy to demonstrate the product page layout. Replace it with the owner-approved flavour description before the shop opens.",
    category: "Signature",
    imageClass: "cookie-photo-one",
    imageAlt: "Placeholder photograph for demo cookie one",
    featured: true,
  },
  {
    slug: "demo-cookie-two",
    name: "Demo Cookie Two",
    shortDescription: "A placeholder for a more indulgent creation.",
    description: "This is sample catalogue copy to demonstrate the product page layout. Replace it with the confirmed product description and details before publishing.",
    category: "Indulgent",
    imageClass: "cookie-photo-two",
    imageAlt: "Placeholder photograph for demo cookie two",
    featured: true,
  },
  {
    slug: "demo-cookie-three",
    name: "Demo Cookie Three",
    shortDescription: "A placeholder for a rotating or seasonal idea.",
    description: "This is sample catalogue copy to demonstrate the product page layout. Replace it with an approved description if this product becomes part of the menu.",
    category: "Seasonal",
    imageClass: "cookie-photo-three",
    imageAlt: "Placeholder photograph for demo cookie three",
    featured: true,
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
