import Link from "next/link";
import { ArrowRight, ArrowUpRight, Ban, Fuel, Gauge, IdCard, UserCheck, Wallet } from "lucide-react";
import { site } from "@/lib/site";

/*
  "Rental terms at a glance" for the home page (user request 23 Nov 2026): six short points taken from
  app/terms/page.tsx – each one opens the matching section of the full Terms & Conditions page.
  Keep the wording in line with the Terms page; change both together.
*/
const points = [
  { Icon: UserCheck, title: `Drivers ${site.minAge}+`, text: "Every driver must be named on the rental agreement.", href: "/terms/#drivers-and-licences" },
  { Icon: IdCard, title: "Licence & ID", text: "UAE licence + Emirates ID, or passport, visa and home licence / IDP.", href: "/terms/#drivers-and-licences" },
  { Icon: Wallet, title: "Pay on delivery", text: "No online payment. A refundable deposit is held for 15 days after return.", href: "/terms/#payment-and-deposit" },
  { Icon: Fuel, title: "Full to full", text: "The car comes with a full tank – return it at the same level.", href: "/terms/#payment-and-deposit" },
  { Icon: Gauge, title: site.kmRule.replace(/^./, (c) => c.toUpperCase()), text: "Extra kilometres are charged at the rate shown on the car page.", href: "/terms/#payment-and-deposit" },
  { Icon: Ban, title: "No smoking or off-road", text: "Smoking, desert driving, racing and drifting are not allowed.", href: "/terms/#use-of-the-vehicle" },
];

export default function TermsSummary() {
  return (
    <section className="container-x mt-24" aria-labelledby="terms-summary-title">
      <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-10">
        <span className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-accent-50" aria-hidden />

        <div data-reveal className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">Terms &amp; conditions</p>
            <h2 id="terms-summary-title" className="h-section mt-2">
              Rental terms at a glance
            </h2>
            <p className="mt-3 text-pretty text-muted">The short version of our rental terms. Tap any point for the details.</p>
          </div>
          <Link href="/terms/" className="group/btn btn-brand shrink-0">
            Read full terms <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />
          </Link>
        </div>

        <ul data-reveal-stagger className="relative mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {points.map(({ Icon, title, text, href }) => (
            <li key={title}>
              <Link
                href={href}
                className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-canvas p-4 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-accent-500/60 hover:bg-white"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-500 text-brand-700 transition-transform duration-300 group-hover:scale-110">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 font-semibold">
                    {title}
                    <ArrowUpRight className="size-4 shrink-0 text-muted transition-[transform,color] duration-300 group-hover:rotate-45 group-hover:text-ink" aria-hidden />
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="relative mt-6 text-xs text-muted">
          Summary only – the rental agreement you sign when you receive the car takes precedence. See the{" "}
          <Link href="/terms/#changes-and-cancellations" className="font-semibold text-ink underline underline-offset-2 hover:text-accent-700">
            cancellation policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
