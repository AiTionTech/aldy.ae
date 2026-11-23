"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav } from "@/lib/site";
import { cn } from "@/lib/utils";

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

/**
 * Desktop navigation (right-aligned): current page underlined in sand, a soft pill that slides behind
 * the hovered/focused link. "Cars" is a plain link – no Economy/Luxury drop-down since the fleet update (23 Nov 2026).
 * `onDark` = header is transparent over the dark home-page video.
 */
export default function NavLinks({ onDark }: { onDark: boolean }) {
  const pathname = usePathname();
  // sliding hover highlight: position/width of the hovered link, relative to the wrapper
  const [hover, setHover] = useState<{ left: number; width: number } | null>(null);
  const track = (e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>) => {
    const li = e.currentTarget;
    setHover({ left: li.offsetLeft, width: li.offsetWidth });
  };
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <div className="relative" onMouseLeave={() => setHover(null)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(null)}>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 rounded-full transition-[transform,width,opacity] duration-300 ease-smooth will-change-transform",
            onDark ? "bg-white/15 ring-1 ring-white/25 ring-inset" : "bg-brand-50 ring-1 ring-brand-100 ring-inset",
            hover ? "opacity-100" : "opacity-0",
          )}
          style={hover ? { transform: `translateX(${hover.left}px)`, width: hover.width } : undefined}
        />
        <ul className="relative flex items-center gap-1">
          {nav.map((n) => {
            const active = isActive(pathname, n.href);
            return (
              <li key={n.href} onMouseEnter={track} onFocus={track}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-[color,transform] duration-200 hover:-translate-y-px",
                    "after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-accent-500 after:transition-transform",
                    active ? "after:scale-x-100" : "after:scale-x-0",
                    onDark ? (active ? "text-white" : "text-white/80 hover:text-white") : active ? "text-brand-700" : "text-ink/75 hover:text-ink",
                  )}
                >
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
