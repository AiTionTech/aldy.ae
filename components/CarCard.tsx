import Link from "next/link";
import { ArrowUpRight, Fuel, Settings2, Users } from "lucide-react";
import type { CardCar } from "@/lib/cars";
import { carPath } from "@/lib/cars";
import { formatAED } from "@/lib/format";
import CardPhotos from "./CardPhotos";

/*
  "Official listing" car card – layout inspired by the 21st.dev Property Preview Card (shadcnspace) and
  Trail Card (ravikatiyar162), rebuilt in the site's slate theme (user: no white cards, "not too dark"):
  - inset photo frame (cross-fades through a few photos) with the car name over a soft bottom shade
  - price pill (sand accent, dark text) next to the monthly price
  - spec row: 3 labelled columns with dividers
  - "View details" footer with an arrow that turns sand on hover
*/
export default function CarCard({ car, priority = false, query = "" }: { car: CardCar; priority?: boolean; query?: string }) {
  const specs = [
    { Icon: Users, label: "Seats", value: `${car.seats}` },
    { Icon: Settings2, label: "Gearbox", value: car.transmission },
    { Icon: Fuel, label: "Fuel", value: car.fuelType },
  ];
  // per-colour card (JAC J7): open the car page with that colour selected, keeping any ?from=&to= dates
  const params = new URLSearchParams(query.startsWith("?") ? query.slice(1) : query);
  if (car.colour) params.set("colour", car.colour.name.toLowerCase());
  const href = `${carPath(car)}${params.size ? `?${params}` : ""}`;
  return (
    <article className="group relative flex flex-col rounded-3xl border border-white/10 bg-brand-500 p-2.5 text-white shadow-card transition-[box-shadow,transform,border-color] duration-500 hover:-translate-y-1.5 hover:border-accent-500/60 hover:shadow-lift">
      {/* inset photo */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-sand">
        <CardPhotos images={car.images} priority={priority} />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 to-transparent" aria-hidden />
        {car.colours && (
          <span className="absolute top-3 right-3 flex gap-1 rounded-full bg-brand-500/90 px-2 py-1.5" role="img" aria-label={`Available in ${car.colours.length} colours`}>
            {car.colours.map((c) => (
              <span key={c.name} className="size-3 rounded-full ring-1 ring-white/40" style={{ background: c.swatch }} />
            ))}
          </span>
        )}
        {car.colour && (
          <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-brand-500/90 py-1 pr-3 pl-1.5 text-xs font-semibold text-white">
            <span className="size-3.5 rounded-full ring-1 ring-white/50" style={{ background: car.colour.swatch }} aria-hidden />
            {car.colour.name}
          </span>
        )}
        {/* name over the photo */}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-xl font-semibold tracking-tight text-white drop-shadow-sm">
            <Link href={href} className="after:absolute after:inset-0 after:z-10">
              {car.name}
            </Link>
          </h3>
          <p className="text-sm text-white/85">
            {car.bodyType} · {car.year}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-4">
        {/* price */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-white/80">
            {car.price.month != null ? (
              <>
                <span className="font-semibold text-white">{formatAED(car.price.month)}</span> / month
              </>
            ) : (
              "Monthly price on request"
            )}
          </p>
          <p className="shrink-0 rounded-full bg-accent-500 px-4 py-2 text-brand-700">
            <span className="text-lg font-bold">{formatAED(car.price.day)}</span>
            <span className="text-xs font-semibold"> / day</span>
          </p>
        </div>

        {/* specs */}
        <ul className="mt-4 grid grid-cols-3 divide-x divide-white/15 border-y border-white/15 py-3">
          {specs.map(({ Icon, label, value }) => (
            <li key={label} className="min-w-0 px-3 first:pl-0">
              <Icon className="size-4 text-accent-500" aria-hidden />
              <p className="mt-1.5 truncate text-sm font-semibold">{value}</p>
              <p className="text-xs text-white/70">{label}</p>
            </li>
          ))}
        </ul>

        {/* footer */}
        <div className="mt-auto flex items-center justify-between py-3.5">
          <span className="text-sm font-semibold text-white/90">View details &amp; book</span>
          <span className="grid size-9 place-items-center rounded-full bg-white/10 transition-colors duration-300 group-hover:bg-accent-500 group-hover:text-brand-700" aria-hidden>
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </div>
      </div>
    </article>
  );
}
