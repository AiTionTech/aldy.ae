import Link from "next/link";
import { ArrowRight, HeartHandshake, MapPin, ShieldCheck, Truck } from "lucide-react";
import { cars, getCar } from "@/lib/cars";
import { locations } from "@/lib/locations";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/common";
import TeamSection from "@/components/TeamSection";
import AnimatedCounter from "@/components/ui/animated-counter";

export const metadata = pageMeta({
  title: "About Aldy Rent A Car – Car Rental Company in Garhoud, Dubai",
  description:
    "Aldy Rent A Car LLC is a Dubai car rental company in Garhoud offering everyday cars, executive saloons and SUVs, simple WhatsApp booking and delivery across Dubai and Sharjah.",
  path: "/about/",
});

// value "pills" – site colours: charcoal, sand accent, slate (same set as the earlier stat cards)
const values = [
  { Icon: HeartHandshake, title: "Customers first", text: "Clear prices, honest advice and a real person on the other end of WhatsApp.", pill: "bg-charcoal text-white", icon: "text-accent-500" },
  { Icon: ShieldCheck, title: "Safe cars", text: "Recent models, cleaned and checked before every rental, with insurance included.", pill: "bg-accent-500 text-brand-700", icon: "text-brand-700" },
  { Icon: Truck, title: "We come to you", text: "Delivery and collection at your home, hotel, office or the airport – 24 hours a day.", pill: "bg-brand-500 text-white", icon: "text-white" },
];

export default function AboutPage() {
  // real figures only (never invent stats): Google rating, cars on the site, delivery areas, support hours
  const stats = [
    { value: site.googleRating, decimals: 1, suffix: "★", label: "Google rating from our customers" },
    { value: cars.length, decimals: 0, suffix: "", label: "Car models, from city cars to the Land Cruiser" },
    { value: locations.length, decimals: 0, suffix: "", label: "Delivery areas in Dubai and Sharjah" },
    { value: 24, decimals: 0, suffix: "/7", label: "Support and car delivery" },
  ];
  const photo = getCar("toyota-land-cruiser")?.images[0];

  return (
    <>
      <PageHeader
        crumbs={[{ name: "About", path: "/about/" }]}
        eyebrow="About us"
        title="A Dubai car rental company that puts customers first"
        intro={`${site.legalName} rents everyday cars, executive saloons and SUVs to residents, visitors and businesses across Dubai and Sharjah.`}
      />

      {/* our story + photo card */}
      <section className="container-x grid items-start gap-12 py-14 lg:grid-cols-[1.3fr_1fr]">
        <div className="prose-aldy text-base leading-8">
          <p>
            From our office in Al Garhoud, minutes from Dubai International Airport, we help people get on the road quickly – whether that means an economical sedan for a month of commuting, a
            family SUV for a holiday or an executive car for a special occasion.
          </p>
          <p>
            Our fleet covers everyday cars such as the Toyota Corolla, Nissan Sunny and Mitsubishi Attrage, family cars like the Mitsubishi Xpander and Toyota Land Cruiser,
            and executive cars including the Mercedes-Benz C300 and Tesla Model 3.
          </p>
          <p>
            We keep booking simple. Choose a car on our website, pick your dates and send the details to us on WhatsApp. We confirm availability and the final price, then deliver the car to you. You
            pay when you receive it – there is no online payment and no account to create.
          </p>
          <h2>Where we operate</h2>
          <p>
            We deliver to {locations.length} areas across Dubai and Sharjah, including both international airports. See all our <Link href="/locations/">delivery locations</Link>.
          </p>
        </div>

        <div data-reveal className="group relative overflow-hidden rounded-3xl bg-charcoal text-white shadow-card lg:sticky lg:top-24">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo.md}
              srcSet={`${photo.thumb} 600w, ${photo.md} 1000w`}
              sizes="(min-width: 1024px) 480px, 100vw"
              alt={photo.alt}
              width={photo.w}
              height={photo.h}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <span className="absolute -top-10 -right-10 size-36 rounded-full bg-white/10" aria-hidden />
          <div className="relative p-6">
            <p className="flex items-start gap-2 text-sm leading-6 text-white/80">
              <MapPin className="mt-1 size-4 shrink-0 text-accent-500" aria-hidden /> {site.address.full}
            </p>
            <Link href="/cars/" className="btn-primary mt-5">
              Browse our {cars.length} cars <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* what we stand for + numbers (adapted from the 21st.dev "About Us Impact Stats" block) */}
      <section className="container-x pt-10 sm:pt-16">
        <div data-reveal className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <p className="eyebrow">What we stand for</p>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">Car rental in Dubai the way it should be – simple, honest and built on</h2>
          <ul className="flex flex-wrap items-center justify-center gap-3">
            {values.map(({ Icon, title, pill, icon }) => (
              <li key={title} className={`flex items-center gap-3 rounded-full px-5 py-2.5 shadow-card transition-transform duration-500 hover:-translate-y-1 sm:px-6 ${pill}`}>
                <Icon className={`size-6 sm:size-7 ${icon}`} aria-hidden />
                <span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</span>
              </li>
            ))}
          </ul>
        </div>

        <ul data-reveal-stagger className="mx-auto mt-10 grid max-w-5xl gap-6 text-center sm:grid-cols-3">
          {values.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-pretty text-muted">{text}</p>
            </li>
          ))}
        </ul>

        {/* counters on a dark band */}
        <div data-reveal className="relative mt-14 overflow-hidden rounded-3xl bg-charcoal px-4 py-6 text-white shadow-card sm:px-8">
          <span className="absolute -top-24 -left-24 size-64 rounded-full border border-white/10" aria-hidden />
          <span className="absolute -right-16 -bottom-28 size-72 rounded-full border border-white/10" aria-hidden />
          <ul className="relative grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <li
                key={s.label}
                className={`flex flex-col items-center justify-start gap-2 px-3 py-8 text-center ${i % 2 ? "border-l border-white/10" : ""} ${i > 1 ? "border-t border-white/10 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <p className="font-display text-5xl font-semibold tracking-tight text-accent-500 sm:text-6xl lg:text-7xl">
                  <AnimatedCounter value={s.value} decimals={s.decimals} />
                  {s.suffix && <span className={s.suffix === "★" ? "ml-1 text-4xl sm:text-5xl" : ""}>{s.suffix}</span>}
                </p>
                <p className="max-w-[16ch] text-sm leading-5 text-white/75">{s.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Meet the team – real managers from content/team.ts (hidden until added) */}
      <TeamSection />
    </>
  );
}
