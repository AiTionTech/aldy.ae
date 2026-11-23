import rawCars from "@/data/cars.json";
import manifest from "@/data/image-manifest.json";
import { carContent, jacColours } from "@/content/cars";
import { formatAED } from "./format";
import type { Prices } from "./pricing";

// Visitors see no categories any more (user, 23 Nov 2026): the Rolls-Royces were removed, so "Luxury" was dropped and the
// filters/menu show just "Cars". "economy" is kept only so /cars/economy/ still builds (old WordPress URLs and
// /cars/luxury/ redirect there – public/_redirects). It is not linked from the menu or filters.
export type Category = "economy";

export const categories: Record<Category, { label: string; title: string; intro: string }> = {
  economy: {
    label: "Economy",
    title: "Economy & everyday cars",
    intro:
      "Reliable cars for daily driving, business trips and monthly rentals – from compact sedans and family MPVs to executive saloons and the Toyota Land Cruiser.",
  },
};

export type CarImage = { src: string; md: string; thumb: string; mini: string; w: number; h: number; alt: string };
export type CarColour = { name: string; swatch: string; images: CarImage[] };

export type Car = {
  slug: string;
  name: string;
  make: string;
  year: number;
  category: Category;
  bodyType: string;
  engine?: string;
  fuelType: "Petrol" | "Electric";
  transmission: string;
  seats: number;
  doors: number;
  bags: number | null;
  price: Prices;
  deposit: number | null; // null = "on request"
  minDays: number;
  extraKmFee: string | null;
  included: string[];
  highlights: string[];
  tagline: string;
  description: string[];
  images: CarImage[];
  colours?: CarColour[];
  featured: boolean;
};

type RawCar = (typeof rawCars)[number];
type ManifestImage = { src: string; md: string; thumb: string; mini: string; w: number; h: number };
const carImages = manifest.cars as Record<string, ManifestImage[]>;

function imagesFor(slug: string, label: string): CarImage[] {
  return (carImages[slug] ?? []).map((img, i) => ({
    ...img,
    alt: i === 0 ? `${label} – front view` : `${label} – photo ${i + 1}`,
  }));
}

const titleCase = (s: string) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase());

function normaliseIncluded(list: string[]) {
  return [...new Set(list.map((i) => titleCase(i.toLowerCase()).replace("Damage Waiver", "Damage Waiver (CDW)")))];
}

function toCar(r: RawCar): Car {
  const c = carContent[r.slug];
  if (!c) throw new Error(`content/cars.ts is missing an entry for "${r.slug}"`);
  const label = `${c.name} ${r.year}`;
  return {
    slug: r.slug,
    name: c.name,
    make: r.make === "Mercedes" ? "Mercedes-Benz" : r.make,
    year: r.year,
    category: r.category as Category,
    bodyType: c.bodyType,
    engine: c.engine,
    fuelType: c.fuelType,
    transmission: r.transmission,
    seats: r.slug === "toyota-land-cruiser" ? 7 : r.seats,
    doors: r.doors,
    bags: r.bags,
    price: { day: r.price_aed.day, week: r.price_aed.week, month: r.price_aed.month },
    deposit: r.deposit_aed, // null = "on request"
    minDays: r.min_days,
    extraKmFee: r.extra_km_fee ? r.extra_km_fee.replace(/\s*\/\s*Extra Km/i, " per extra km") : null,
    included: normaliseIncluded(r.included.length ? r.included : ["Third Party Liability"]),
    highlights: c.highlights,
    tagline: c.tagline,
    description: c.description,
    images: imagesFor(r.slug, label),
    featured: !!c.featured,
  };
}

const colourSlugs = new Set<string>(jacColours.map((c) => c.slug).filter((s) => s !== "jac-j7"));

function buildCars(): Car[] {
  const active = rawCars.filter((r) => r.status === "active");
  const list = active.filter((r) => !colourSlugs.has(r.slug)).map(toCar);
  // Merge the JAC J7 colour listings into one car (HANDOVER §8.5)
  const jac = list.find((c) => c.slug === "jac-j7");
  if (jac) {
    jac.colours = jacColours.map((col) => ({
      name: col.name,
      swatch: col.swatch,
      images: imagesFor(col.slug, `JAC J7 ${jac.year} ${col.name.toLowerCase()}`),
    }));
    jac.images = jac.colours[0].images;
  }
  return list.sort((a, b) => b.price.day - a.price.day);
}

export const cars: Car[] = buildCars();

export const getCar = (slug: string) => cars.find((c) => c.slug === slug);
export const carsInCategory = (cat: Category) => cars.filter((c) => c.category === cat);
export const featuredCars = () => cars.filter((c) => c.featured);
export const makes = () => [...new Set(cars.map((c) => c.make))].sort();
export const carPath = (c: Pick<Car, "slug">) => `/cars/${c.slug}/`;

/** Cars similar in price/category for "You may also like" */
export function relatedCars(car: Car, n = 3): Car[] {
  return cars
    .filter((c) => c.slug !== car.slug)
    .sort((a, b) => {
      const sameA = a.category === car.category ? 0 : 1;
      const sameB = b.category === car.category ? 0 : 1;
      return sameA - sameB || Math.abs(a.price.day - car.price.day) - Math.abs(b.price.day - car.price.day);
    })
    .slice(0, n);
}

/** Minimal shape for car cards – keeps the client payload small when cards render inside client components */
export type CardCar = Pick<Car, "slug" | "name" | "make" | "year" | "category" | "bodyType" | "seats" | "transmission" | "fuelType" | "price"> & {
  /** unique per card (slug, or slug + colour for the per-colour cards) – use as the React key */
  key: string;
  images: CarImage[];
  colours?: { name: string; swatch: string }[];
  /** set on a per-colour card: opens the car page with this colour selected (?colour=) */
  colour?: { name: string; swatch: string };
};
export const toCard = (c: Car): CardCar => ({
  key: c.slug,
  slug: c.slug,
  name: c.name,
  make: c.make,
  year: c.year,
  category: c.category,
  bodyType: c.bodyType,
  seats: c.seats,
  transmission: c.transmission,
  fuelType: c.fuelType,
  price: c.price,
  images: c.images.slice(0, 4), // cards cross-fade through up to 4 photos (components/CardPhotos.tsx)
  colours: c.colours?.map(({ name, swatch }) => ({ name, swatch })),
});

/**
 * Cards for full car lists (/cars/, /cars/economy/): a car with colour options (JAC J7) becomes one card per colour
 * with that colour's photos (user request 23 Nov 2026). The car page stays one page with the colour picker.
 */
export const toCards = (c: Car): CardCar[] =>
  c.colours?.length
    ? c.colours.map((col) => ({
        ...toCard(c),
        key: `${c.slug}-${col.name.toLowerCase()}`,
        name: `${c.name} ${col.name}`,
        images: col.images.slice(0, 4),
        colours: undefined,
        colour: { name: col.name, swatch: col.swatch },
      }))
    : [toCard(c)];

/** What the gallery + booking widget need on the client */
export type ShowcaseCar = Pick<Car, "slug" | "name" | "year" | "price" | "minDays" | "images" | "colours">;
export const toShowcase = (c: Car): ShowcaseCar => ({
  slug: c.slug,
  name: c.name,
  year: c.year,
  price: c.price,
  minDays: c.minDays,
  images: c.images,
  colours: c.colours,
});

export const cheapestDay = (list: Car[] = cars) => Math.min(...list.map((c) => c.price.day));
export const priciestDay = (list: Car[] = cars) => Math.max(...list.map((c) => c.price.day));

/** Cheapest and most expensive car per day – used for "From the AED 69-a-day Attrage to the Land Cruiser" lines */
export function fleetRange() {
  const byDay = [...cars].sort((a, b) => a.price.day - b.price.day);
  return { cheapest: byDay[0]!, priciest: byDay[byDay.length - 1]! };
}

/** e.g. "From the AED 69-a-day Mitsubishi Attrage to the Toyota Land Cruiser VXR" */
export function fleetLine() {
  const { cheapest, priciest } = fleetRange();
  return `From the ${formatAED(cheapest.price.day)}-a-day ${cheapest.name} to the ${priciest.name}`;
}
