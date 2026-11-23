import Link from "next/link";
import { brandLogos } from "@/content/brands";
import { cars } from "@/lib/cars";

/*
  Brand strip on the home page (user requests 23 Nov 2026): every make in the fleet as a logo tile, in the brand's
  own colours (no grey, no hover colour change), no prices or model counts – and it scrolls sideways on its own.
  - Built from the car data, so a new make appears automatically. Logos: content/brands.ts.
  - Two copies of the list slide left forever (CSS .brand-track in globals.css); the second copy is aria-hidden and
    not focusable. Pauses on hover/focus; reduced motion → one static, wrapped row.
  - Each tile opens /cars/ filtered to that make (components/CarFilters.tsx reads ?make=).
*/
export default function BrandStrip() {
  const makes = [...new Set(cars.map((c) => c.make))].sort((a, b) => cars.filter((c) => c.make === b).length - cars.filter((c) => c.make === a).length || a.localeCompare(b));

  const tiles = (copy: boolean) =>
    makes.map((make) => {
      const logo = brandLogos[make];
      return (
        <li key={`${make}-${copy}`} className="shrink-0">
          <Link
            href={`/cars/?make=${encodeURIComponent(make)}`}
            tabIndex={copy ? -1 : undefined}
            className="flex h-28 w-40 flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-accent-500/60 hover:shadow-lift sm:w-44"
          >
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo.src} alt="" width={logo.w} height={logo.h} loading="lazy" decoding="async" className="h-11 w-auto max-w-[7.5rem] object-contain" />
            ) : (
              <span className="font-display text-3xl font-bold tracking-[0.12em] text-ink" aria-hidden>
                {make}
              </span>
            )}
            <span className="text-sm font-semibold">{make}</span>
          </Link>
        </li>
      );
    });

  return (
    <section className="pt-16" aria-labelledby="brands-title">
      <div data-reveal className="container-x flex flex-col items-center text-center">
        <p className="eyebrow">Brands</p>
        <h2 id="brands-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {makes.length} trusted brands, one WhatsApp away
        </h2>
      </div>

      <div className="brand-marquee relative mt-8 overflow-hidden py-3">
        {/* soft fade at both edges (plain gradients – cheaper than a CSS mask) */}
        <span className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-canvas to-transparent sm:w-24" aria-hidden />
        <span className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-canvas to-transparent sm:w-24" aria-hidden />
        {/* no gap between the copies – each list ends with the same padding, so -50% lines up exactly (no jump) */}
        <div className="brand-track flex w-max">
          <ul className="flex shrink-0 gap-4 pr-4" aria-label="Car brands in our fleet">
            {tiles(false)}
          </ul>
          <ul className="flex shrink-0 gap-4 pr-4" aria-hidden="true">
            {tiles(true)}
          </ul>
        </div>
      </div>
    </section>
  );
}
