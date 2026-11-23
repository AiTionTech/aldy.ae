import { ArrowUpRight, Quote } from "lucide-react";
import manifest from "@/data/image-manifest.json";
import { team } from "@/content/team";
import { site } from "@/lib/site";
import { LinkedInIcon } from "./icons";
import { SectionHeading } from "./common";

/*
  "Meet the team" for /about/ – adapted from the 21st.dev "Team Section" by Shadcn Studio
  (https://21st.dev/@clevision/components/shadcn-studio-team-section-01): portrait, name, divider, role, short bio.
  Compact version (user: smaller frame, 23 Nov 2026): light card with a small photo frame next to the text.
  Inline details inside each card: sand backplate behind the photo, role pill, soft corner circle + quote mark,
  sand bar on the left that grows on hover, LinkedIn footer row. Initials avatar on charcoal when there is no photo yet.
  Real people only – content/team.ts. Renders nothing while the list is empty.
*/

type Photo = { src: string; thumb: string; w: number; h: number };
const photos = (manifest as { team?: Record<string, Photo> }).team ?? {};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

export default function TeamSection() {
  if (!team.length) return null;
  return (
    <section className="container-x pt-20" aria-labelledby="team-title">
      <div id="team-title">
        <SectionHeading eyebrow="Our team" title="Meet the people behind Aldy" intro="The team that runs Aldy Rent A Car day to day – and the people you speak to on WhatsApp." />
      </div>
      <ul data-reveal-stagger className={`mt-10 grid gap-5 md:grid-cols-2 ${team.length > 2 ? "lg:grid-cols-3" : "max-w-4xl"}`}>
        {team.map((m, i) => {
          const photo = photos[m.slug];
          const label = `${m.name}, ${m.role} at ${site.name}`;
          return (
            <li
              key={m.slug}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-accent-500/50 hover:shadow-lift"
            >
              {/* inline decoration: sand bar on the left, soft corner circle, quote mark */}
              <span className="absolute inset-y-6 left-0 w-1 origin-center scale-y-50 rounded-r-full bg-accent-500 transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
              <span className="pointer-events-none absolute -top-14 -right-14 size-36 rounded-full bg-accent-50 transition-transform duration-700 group-hover:scale-125" aria-hidden />
              <Quote className="pointer-events-none absolute top-5 right-5 hidden size-6 sm:block text-accent-500/60" aria-hidden />

              <div className="relative flex flex-1 gap-4 p-5 pb-4 sm:gap-5">
                {/* small photo frame on a tilted sand backplate */}
                <div className="relative shrink-0 self-start pt-1 pl-1">
                  <span className={`absolute inset-0 rounded-2xl bg-accent-500/25 ${i % 2 ? "-rotate-6" : "rotate-6"} transition-transform duration-500 group-hover:rotate-0`} aria-hidden />
                  <div className="relative size-20 overflow-hidden rounded-2xl bg-canvas ring-4 ring-white sm:size-28">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo.thumb}
                        alt={label}
                        width={photo.w}
                        height={photo.h}
                        loading="lazy"
                        decoding="async"
                        className="size-full origin-[50%_12%] scale-[1.45] object-cover object-top transition-transform duration-500 group-hover:scale-[1.52]"
                      />
                    ) : (
                      <div className="grid size-full place-items-center bg-charcoal" role="img" aria-label={label}>
                        <span className="font-display text-4xl font-bold text-accent-500" aria-hidden>
                          {initials(m.name)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1 sm:pr-6">
                  <p className="inline-flex rounded-full bg-accent-50 px-2.5 py-1 text-[0.65rem] whitespace-nowrap sm:text-[0.7rem] font-semibold tracking-[0.12em] text-accent-700 uppercase ring-1 ring-accent-500/30">{m.role}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">{m.name}</h3>
                  {m.bio && <p className="mt-2 text-sm leading-6 text-pretty text-muted">{m.bio}</p>}
                </div>
              </div>

              {/* footer row */}
              {m.linkedin && (
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${m.linkedinLabel ?? `${m.name} on LinkedIn`} (opens in a new tab)`}
                  className="relative mx-5 flex items-center justify-between border-t border-line py-3.5 text-sm font-semibold text-ink/80 transition-colors hover:text-[#0a66c2]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-full bg-canvas text-ink/70 transition-colors group-hover:bg-[#0a66c2] group-hover:text-white">
                      <LinkedInIcon className="size-3.5" />
                    </span>
                    LinkedIn
                  </span>
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
