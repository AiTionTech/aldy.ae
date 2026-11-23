"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Flag, Info, MapPin, Phone, UserRound } from "lucide-react";
import { estimatePrice, rentalDays, type Prices } from "@/lib/pricing";
import { addDays, formatAED, todayInDubai } from "@/lib/format";
import { bookingLink } from "@/lib/whatsapp";
import { site } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

type Props = {
  carName: string;
  year: number;
  carPath: string;
  price: Prices;
  minDays: number;
  locations: string[];
  colour?: string;
};

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/*
  Look adapted from the 21st.dev "Ride Booking Form" (ravikatiyar162): dark panel, pick-up / drop-off stacked in one
  box joined by a dashed line, soft dark fields with icons. Charcoal + sand theme; booking logic unchanged.
*/
const row =
  "flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 transition-colors focus-within:border-accent-500 focus-within:bg-white/[0.1] hover:bg-white/[0.09]";
const input = "w-full bg-transparent text-base text-white outline-none [color-scheme:dark] placeholder:text-white/40 sm:text-sm";

export default function BookingWidget({ carName, year, carPath, price, minDays, locations, colour }: Props) {
  const id = useId();
  const [today, setToday] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [location, setLocation] = useState("");
  const [name, setName] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  // Dates depend on "today" and the URL – set them on the client only (the page is static HTML)
  useEffect(() => {
    const t = todayInDubai();
    const q = new URLSearchParams(window.location.search);
    const qf = q.get("from") ?? "";
    const qt = q.get("to") ?? "";
    const f = ISO.test(qf) && qf >= t ? qf : addDays(t, 1);
    const d = ISO.test(qt) && qt > f ? qt : addDays(f, Math.max(minDays, 3));
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from URL/clock */
    setToday(t);
    setFrom(f);
    setTo(d);
    const ql = q.get("location");
    if (ql && locations.includes(ql)) setLocation(ql);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [minDays, locations]);

  const days = from && to ? rentalDays(from, to) : 0;

  const error = useMemo(() => {
    if (!from || !to) return "Choose your pick-up and drop-off dates.";
    if (today && from < today) return "Pick-up date can't be in the past.";
    if (to <= from) return "Drop-off must be after pick-up.";
    if (days < minDays) return `Minimum rental for this car is ${minDays} ${minDays === 1 ? "day" : "days"}.`;
    return null;
  }, [from, to, today, days, minDays]);

  const estimate = error ? null : estimatePrice(price, days);

  const href = error
    ? undefined
    : bookingLink({ carName, year, carPath, colour, from, to, days, location, name, estimate });

  const onFromChange = (v: string) => {
    setFrom(v);
    if (v && (!to || to <= v)) setTo(addDays(v, Math.max(minDays, 1)));
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-charcoal p-5 text-white shadow-lift sm:p-6">
      <span className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full border border-white/10" aria-hidden />
      <div className="relative flex items-end justify-between gap-2">
        <p>
          <span className="block text-xs font-semibold tracking-[0.16em] text-white/60 uppercase">Book this car</span>
          <span className="mt-1 block">
            <span className="font-display text-3xl font-bold text-accent-500">{formatAED(price.day)}</span>
            <span className="text-sm text-white/70"> / day</span>
          </span>
        </p>
        <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
          Min. {minDays} {minDays === 1 ? "day" : "days"}
        </p>
      </div>

      <form
        className="relative mt-5 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setShowErrors(true);
          if (href) window.open(href, "_blank", "noopener");
        }}
        noValidate
      >
        {/* pick-up → drop-off in one box, joined by a dashed line */}
        <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-1">
          <span className="absolute top-8 bottom-8 left-[1.85rem] border-l border-dashed border-white/30" aria-hidden />
          <div className="relative flex items-center gap-3 py-2.5">
            <span className="z-[1] grid size-7 shrink-0 place-items-center rounded-full bg-accent-500 text-brand-700">
              <CalendarDays className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor={`${id}-from`} className="block text-xs font-medium text-white/60">
                Pick-up date
              </label>
              <input id={`${id}-from`} type="date" className={input} value={from} min={today || undefined} onChange={(e) => onFromChange(e.target.value)} required />
            </div>
          </div>
          <hr className="ml-10 border-white/10" />
          <div className="relative flex items-center gap-3 py-2.5">
            <span className="z-[1] grid size-7 shrink-0 place-items-center rounded-full border border-white/25 bg-charcoal text-white">
              <Flag className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor={`${id}-to`} className="block text-xs font-medium text-white/60">
                Drop-off date
              </label>
              <input id={`${id}-to`} type="date" className={input} value={to} min={from ? addDays(from, 1) : undefined} onChange={(e) => setTo(e.target.value)} required />
            </div>
          </div>
        </div>

        <div className={row}>
          <MapPin className="size-4 shrink-0 text-white/55" aria-hidden />
          <div className="min-w-0 flex-1 py-2">
            <label htmlFor={`${id}-loc`} className="block text-xs font-medium text-white/60">
              Pick-up location <span className="font-normal text-white/45">(optional)</span>
            </label>
            <select id={`${id}-loc`} className={`${input} cursor-pointer`} value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">Choose an area…</option>
              <option value="Aldy office, Garhoud">Aldy office, Garhoud</option>
              {locations.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={row}>
          <UserRound className="size-4 shrink-0 text-white/55" aria-hidden />
          <div className="min-w-0 flex-1 py-2">
            <label htmlFor={`${id}-name`} className="block text-xs font-medium text-white/60">
              Your name <span className="font-normal text-white/45">(optional)</span>
            </label>
            <input id={`${id}-name`} type="text" className={input} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sara Ahmed" maxLength={60} />
          </div>
        </div>

        <div aria-live="polite" className="min-h-6">
          {error && (showErrors || (from && to)) ? (
            <p className="flex items-start gap-2 rounded-xl bg-red-500/15 px-3 py-2.5 text-sm text-red-200">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
            </p>
          ) : estimate ? (
            <div className="rounded-2xl border border-accent-500/30 bg-accent-500/10 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-white/80">
                  <CalendarDays className="size-4" aria-hidden /> {days} {days === 1 ? "day" : "days"}
                </span>
                <span className="text-xl font-bold text-accent-500">{estimate.kind === "price" ? formatAED(estimate.total) : "Ask for price"}</span>
              </div>
              <p className="mt-1 text-xs text-white/65">
                {estimate.kind === "price"
                  ? `Estimated price${estimate.basis !== "daily" ? ` (${estimate.basis} rate)` : ""} – final price confirmed on WhatsApp`
                  : "We'll send you our best long-term price on WhatsApp"}
              </p>
            </div>
          ) : null}
        </div>

        <button type="submit" className="group btn-wa w-full py-3.5 text-base" aria-disabled={!!error}>
          <WhatsAppIcon className="size-5" /> Book on WhatsApp
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
        </button>
        <a
          href={site.phoneHref}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-3 text-sm font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/10"
        >
          <Phone className="size-4" aria-hidden /> Call {site.phoneDisplay}
        </a>
        <p className="text-center text-xs text-white/60">No payment online – pay when you receive the car.</p>
      </form>
    </div>
  );
}
