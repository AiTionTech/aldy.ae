import type { Metadata } from "next";
import { locationSeo } from "@/content/location-seo";
import type { Car } from "./cars";
import { formatAED } from "./format";
import type { Location } from "./locations";
import { absoluteUrl, site } from "./site";

type PageMeta = {
  title: string; // full title – kept unique per page
  description: string;
  path: string; // e.g. /cars/mazda-cx30/
  image?: string; // absolute path under /public
  type?: "website" | "article";
};

const DEFAULT_IMAGE = "/images/cars/toyota-land-cruiser/1.webp";

export function pageMeta({ title, description, path, image = DEFAULT_IMAGE, type = "website" }: PageMeta): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      type,
      url: absoluteUrl(path),
      siteName: site.name,
      title,
      description,
      locale: "en_AE",
      images: [{ url: absoluteUrl(image) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl(image)] },
  };
}

/** Google cuts titles at about 60 characters: use the full brand name when it fits, otherwise just "Aldy" */
const withBrand = (s: string) => (`${s} | ${site.name}`.length <= 62 ? `${s} | ${site.name}` : `${s} | Aldy`);

export function carMeta(car: Car): Pick<PageMeta, "title" | "description"> {
  const day = formatAED(car.price.day);
  const price = car.price.month != null ? `${day}/day or ${formatAED(car.price.month)}/month` : `${day}/day`;
  return {
    title: withBrand(`Rent ${car.name} in Dubai from ${day}/day`),
    description: `${car.name} ${car.year}, ${car.seats} seats: ${price}. Daily, weekly or monthly rental with 24-hour delivery in Dubai. Book on WhatsApp.`,
  };
}

/** `fromDay` = cheapest car per day (cheapestDay()) */
export function locationMeta(l: Location, fromDay: number): Pick<PageMeta, "title" | "description"> {
  const seo = locationSeo[l.slug];
  if (!seo) throw new Error(`content/location-seo.ts is missing "${l.slug}"`);
  const from = `${formatAED(fromDay)}/day`;
  if (l.group === "Al Ain")
    return {
      title: `Car Rental in ${l.name} from ${from} | ${site.name}`,
      description: `Rent a car for ${l.name} from ${from}. Collect in Dubai or ask about delivery to ${l.name}. Daily, weekly or monthly – book on WhatsApp.`,
    };
  // "Dubai Marina" and "Al Nahda Sharjah" already name the city
  const place = seo.place ?? (/Dubai|Sharjah/.test(l.name) ? l.name : `${l.name}, Dubai`);
  const title = `Car Rental in ${place} | 24-Hour Delivery | Aldy`;
  return {
    title: title.length <= 62 ? title : title.replace("24-Hour", "24h"), // long area names
    description: `Rent a car in ${place.replace(/, Dubai$/, "")} from ${from}. 24-hour delivery ${seo.near}. Daily, weekly or monthly – book on WhatsApp.`,
  };
}
