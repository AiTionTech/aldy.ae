// Car-brand logos for the home page brand strip (components/BrandStrip.tsx), in each brand's own colours.
// Files in public/images/brands/ (23 Nov 2026):
//   - Toyota emblem: Simple Icons path in Toyota red (#EB0A1E)
//   - Mercedes-Benz star, Tesla T, Mitsubishi diamonds, Nissan 2020, MG 2021: Wikimedia Commons (public-domain logo files)
//   - JAC badge: jacuae.com (official UAE distributor site)
// The logos are trademarks of their owners – used only to show which makes Aldy rents.
// Keys = the `make` values from lib/cars.ts (e.g. "Mercedes-Benz"). A make without an entry shows a text wordmark.

export type BrandLogo = { src: string; w: number; h: number };

export const brandLogos: Record<string, BrandLogo> = {
  Toyota: { src: "/images/brands/toyota.svg", w: 240, h: 168 },
  "Mercedes-Benz": { src: "/images/brands/mercedes-benz.webp", w: 240, h: 240 },
  Tesla: { src: "/images/brands/tesla.svg", w: 255, h: 254 },
  Mitsubishi: { src: "/images/brands/mitsubishi.svg", w: 225, h: 194 },
  Nissan: { src: "/images/brands/nissan.svg", w: 265, h: 221 },
  MG: { src: "/images/brands/mg.svg", w: 1040, h: 1040 },
  JAC: { src: "/images/brands/jac.webp", w: 360, h: 137 },
};
