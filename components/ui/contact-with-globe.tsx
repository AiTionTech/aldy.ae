"use client";

/*
  Contact section with an animated wireframe globe.
  Based on the shadcn-style "contact-with-globe" component, adapted for aldy.ae:
  - Aldy's real contact details (passed in as props from lib/site.ts) – no placeholder content
  - the form has no server (static site): "Send on WhatsApp" opens WhatsApp with the message filled in,
    and "Send by email" opens the visitor's mail app
  - world map served from /geo/countries-110m.json (our own static file, not a third-party CDN)
  - layout (19-20 Nov 2026): form card with topic chips + office card with the globe; theme tokens only, Dubai marker
  - respects prefers-reduced-motion
*/

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarCheck, CheckCheck, Clock, Ellipsis, FileText, Mail, MapPin, MessageSquareText, Navigation, Phone, Star, Tag, Truck, UserRound } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import * as d3 from "d3";
import { feature } from "topojson-client";
import type { GeometryCollection, GeometryObject, Topology } from "topojson-specification";
import type { GeoPermissibleObjects } from "d3";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";


/* ------------------------------------------------------------------ */
/* Globe                                                               */
/* ------------------------------------------------------------------ */

interface GlobeMarker {
  /** [latitude, longitude] */
  coordinates: [number, number];
  label?: string;
}

interface GlobeWireframeProps {
  width?: number;
  height?: number;
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  graticuleColor?: string;
  graticuleOpacity?: number;
  sphereOutlineColor?: string;
  sphereOutlineWidth?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  rotateToLocation?: string | [number, number];
  rotateCities?: string[];
  rotationSpeed?: number;
  initialRotation?: [number, number];
  enableInteraction?: boolean;
  showGraticule?: boolean;
  startAsGlobe?: boolean;
  countryFillColor?: string;
  countryHoverColor?: string;
  variant?: "wireframe" | "wireframesolid" | "solid";
  scale?: number;
  backgroundColor?: string;
  /** URL of a world-atlas TopoJSON file */
  mapUrl?: string;
  markers?: GlobeMarker[];
  markerColor?: string;
}

interface GeoFeature {
  type: string;
  geometry: GeometryObject;
  properties: Record<string, unknown>;
}

interface WorldAtlasTopology extends Topology {
  objects: { countries: GeometryCollection };
}

interface CustomProjection extends d3.GeoProjection {
  alpha(value: number): CustomProjection;
  alpha(): number;
}

const cityCoordinates: Record<string, [number, number]> = {
  "san francisco": [37.7749, -122.4194],
  "new york": [40.7128, -74.006],
  london: [51.5074, -0.1278],
  tokyo: [35.6762, 139.6503],
  paris: [48.8566, 2.3522],
  moscow: [55.7558, 37.6176],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
  mumbai: [19.076, 72.8777],
  "los angeles": [34.0522, -118.2437],
  chicago: [41.8781, -87.6298],
};

function orthographicRaw(x: number, y: number): [number, number] {
  const cosy = Math.cos(y);
  return [cosy * Math.sin(x), Math.sin(y)];
}

function equirectangularRaw(lambda: number, phi: number): [number, number] {
  return [lambda, phi];
}

function interpolateProjection(
  raw0: (lambda: number, phi: number) => [number, number],
  raw1: (lambda: number, phi: number) => [number, number],
): CustomProjection {
  let t = 0;
  const createRawProjection =
    (alpha: number) =>
    (lambda: number, phi: number): [number, number] => {
      const [x0, y0] = raw0(lambda, phi);
      const [x1, y1] = raw1(lambda, phi);
      return [x0 + alpha * (x1 - x0), y0 + alpha * (y1 - y0)];
    };

  const projection = d3.geoProjection(createRawProjection(t)) as unknown as CustomProjection;

  const alphaMethod = ((value?: number): CustomProjection | number => {
    if (value !== undefined) {
      t = +value;
      const next = d3.geoProjection(createRawProjection(t)) as unknown as CustomProjection;
      if (projection.scale()) next.scale(projection.scale());
      if (projection.translate()) next.translate(projection.translate());
      if (projection.rotate()) next.rotate(projection.rotate());
      if (projection.precision()) next.precision(projection.precision());
      next.alpha = alphaMethod as CustomProjection["alpha"];
      return next;
    }
    return t;
  }) as CustomProjection["alpha"];

  projection.alpha = alphaMethod;
  return projection;
}

/** [lon, lat] rotation that centres the globe on a city name or [lat, lng] pair */
function rotationFor(location: string | [number, number] | undefined, fallback: [number, number]): [number, number] {
  if (!location) return fallback;
  const c = typeof location === "string" ? cityCoordinates[location.toLowerCase()] : location;
  return c ? [-c[1], -c[0]] : fallback;
}

export function GlobeWireframe({
  width,
  height,
  className = "aspect-square w-full max-w-150",
  strokeColor = "currentColor",
  strokeWidth = 1.0,
  graticuleColor = "currentColor",
  graticuleOpacity = 0.2,
  sphereOutlineColor = "currentColor",
  sphereOutlineWidth = 1,
  autoRotate = true,
  autoRotateSpeed = 0.5,
  rotateToLocation,
  rotateCities = [],
  rotationSpeed = 3000,
  initialRotation = [0, 0],
  enableInteraction = true,
  showGraticule = true,
  startAsGlobe = true,
  countryFillColor,
  countryHoverColor,
  variant = "wireframe",
  scale = 1,
  backgroundColor,
  mapUrl = "/geo/countries-110m.json",
  markers = [],
  markerColor = "var(--color-accent-500)",
}: GlobeWireframeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress] = useState(startAsGlobe ? 0 : 100);
  const [worldData, setWorldData] = useState<GeoFeature[]>([]);
  const [rotation, setRotation] = useState<[number, number]>(() => rotationFor(rotateToLocation, initialRotation));
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState([0, 0]);
  const [isVisible, setIsVisible] = useState(false);
  const rotationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const rotationAnimFrame = useRef<number | null>(null);
  const rotationStartTime = useRef<number | null>(null);
  const rotationFrom = useRef<[number, number]>([0, 0]);
  const rotationTo = useRef<[number, number]>([0, 0]);
  const animationFrame = useRef<number | null>(null);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const rotationRef = useRef(rotation);

  useEffect(() => {
    rotationRef.current = rotation;
  }, [rotation]);

  const useResponsive = !width && !height;
  const finalWidth = useResponsive ? dimensions.width : width || 800;
  const finalHeight = useResponsive ? dimensions.height : height || 500;

  const defaultCountryFillColor = countryFillColor || (variant === "solid" ? "currentColor" : "none");
  const defaultBackgroundColor = backgroundColor || "transparent";

  // size + visibility (only animate while on screen)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let resizeObserver: ResizeObserver | null = null;
    if (useResponsive) {
      resizeObserver = new ResizeObserver(([entry]) => {
        const w = Math.round(entry.contentRect.width) || 300;
        setDimensions({ width: w, height: w });
      });
      resizeObserver.observe(container);
    }

    const io = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.1 });
    io.observe(container);

    return () => {
      resizeObserver?.disconnect();
      io.disconnect();
    };
  }, [useResponsive]);

  // world map – loaded once the globe scrolls into view
  useEffect(() => {
    if (!isVisible || worldData.length) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(mapUrl);
        const world = (await response.json()) as WorldAtlasTopology;
        const countries = feature(world, world.objects.countries).features as unknown as GeoFeature[];
        if (!cancelled) setWorldData(countries);
      } catch (err) {
        console.error("Globe: could not load world map", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isVisible, mapUrl, worldData.length]);

  // continuous rotation (disabled for visitors who prefer reduced motion)
  useEffect(() => {
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!autoRotate || reduced || !isVisible || isDragging || rotateCities.length > 0) return;

    const rotate = () => {
      setRotation((prev) => [(prev[0] + autoRotateSpeed) % 360, prev[1]]);
      animationFrame.current = requestAnimationFrame(rotate);
    };
    animationFrame.current = requestAnimationFrame(rotate);
    return () => {
      if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
    };
  }, [autoRotate, autoRotateSpeed, isVisible, isDragging, rotateCities.length]);

  const animateRotationTo = useCallback((target: [number, number], duration = 1200) => {
    if (rotationAnimFrame.current) cancelAnimationFrame(rotationAnimFrame.current);
    rotationFrom.current = rotationRef.current;
    rotationTo.current = target;
    rotationStartTime.current = performance.now();

    const animate = (time: number) => {
      const t = Math.min((time - (rotationStartTime.current || 0)) / duration, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setRotation([
        rotationFrom.current[0] + (rotationTo.current[0] - rotationFrom.current[0]) * eased,
        rotationFrom.current[1] + (rotationTo.current[1] - rotationFrom.current[1]) * eased,
      ]);
      if (t < 1) rotationAnimFrame.current = requestAnimationFrame(animate);
    };
    rotationAnimFrame.current = requestAnimationFrame(animate);
  }, []);

  // optional city tour
  useEffect(() => {
    if (rotateCities.length === 0 || !isVisible) return;
    const goTo = (index: number) => {
      const c = cityCoordinates[rotateCities[index].toLowerCase()];
      if (c) animateRotationTo([-c[1], -c[0]], rotationSpeed * 0.6);
    };
    goTo(currentCityIndex);
    rotationInterval.current = setInterval(() => {
      const next = (currentCityIndex + 1) % rotateCities.length;
      goTo(next);
      setCurrentCityIndex(next);
    }, rotationSpeed);
    return () => {
      if (rotationInterval.current) clearInterval(rotationInterval.current);
    };
  }, [rotateCities, currentCityIndex, rotationSpeed, isVisible, animateRotationTo]);

  const pointerPos = (event: React.PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    return rect ? [event.clientX - rect.left, event.clientY - rect.top] : null;
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    if (!enableInteraction) return;
    const p = pointerPos(event);
    if (!p) return;
    setIsDragging(true);
    setLastMouse(p);
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!isDragging || !enableInteraction) return;
    const p = pointerPos(event);
    if (!p) return;
    const dx = p[0] - lastMouse[0];
    const dy = p[1] - lastMouse[1];
    const sensitivity = variant === "wireframe" && progress / 100 >= 0.5 ? 0.25 : 0.5;
    setRotation((prev) => [prev[0] + dx * sensitivity, Math.max(-90, Math.min(90, prev[1] - dy * sensitivity))]);
    setLastMouse(p);
  };

  const stopDragging = () => setIsDragging(false);

  // draw
  useEffect(() => {
    if (!svgRef.current || worldData.length === 0 || !isVisible) return;
    if (useResponsive && dimensions.width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    let finalCountryFill = "none";
    let finalStrokeWidth = strokeWidth;
    let finalOpacity = 1.0;
    let renderGraticule = showGraticule;
    let finalGraticuleOpacity = graticuleOpacity;
    let finalSphereOutlineWidth = sphereOutlineWidth;

    if (variant === "wireframesolid") {
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = 1.5;
    } else if (variant === "solid") {
      finalCountryFill = defaultCountryFillColor;
      finalStrokeWidth = strokeWidth * 0.5;
      finalOpacity = 0.3;
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = 1.5;
    }

    if (defaultBackgroundColor !== "transparent") {
      svg
        .append("circle")
        .attr("cx", finalWidth / 2)
        .attr("cy", finalHeight / 2)
        .attr("r", (Math.min(finalWidth, finalHeight) / 2) * scale * 0.9)
        .attr("fill", defaultBackgroundColor);
    }

    let projection: d3.GeoProjection | CustomProjection;
    const path = d3.geoPath();

    if (variant === "wireframe") {
      const alpha = Math.pow(progress / 100, 0.5);
      const baseScale = Math.min(finalWidth, finalHeight) / 2;
      const scaleRange = d3.scaleLinear().domain([0, 1]).range([baseScale * 0.9 * scale, baseScale * 0.54 * scale]);
      projection = interpolateProjection(orthographicRaw, equirectangularRaw)
        .scale(scaleRange(alpha))
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(0.1);
      (projection as CustomProjection).alpha(alpha);
    } else {
      projection = d3
        .geoOrthographic()
        .scale((Math.min(finalWidth, finalHeight) / 2) * scale * 0.9)
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(0.1);
    }
    path.projection(projection);

    if (renderGraticule && finalGraticuleOpacity > 0) {
      const graticule = d3.geoGraticule();
      const d = path(graticule());
      if (d)
        svg
          .append("path")
          .attr("d", d)
          .attr("fill", "none")
          .attr("stroke", graticuleColor)
          .attr("stroke-width", 1)
          .attr("opacity", finalGraticuleOpacity);
    }

    svg
      .selectAll(".country")
      .data(worldData)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", (d: GeoFeature) => {
        try {
          const p = path(d as unknown as GeoPermissibleObjects);
          return p && !p.includes("NaN") && !p.includes("Infinity") ? p : "";
        } catch {
          return "";
        }
      })
      .attr("fill", finalCountryFill)
      .attr("stroke", strokeColor)
      .attr("stroke-width", finalStrokeWidth)
      .attr("opacity", finalOpacity)
      .on("mouseenter", function (this: SVGPathElement) {
        if (countryHoverColor && variant === "solid") d3.select(this).attr("fill", countryHoverColor);
      })
      .on("mouseleave", function (this: SVGPathElement) {
        if (variant === "solid") d3.select(this).attr("fill", finalCountryFill);
      });

    const sphere = path({ type: "Sphere" });
    if (sphere)
      svg
        .append("path")
        .attr("d", sphere)
        .attr("fill", "none")
        .attr("stroke", sphereOutlineColor)
        .attr("stroke-width", finalSphereOutlineWidth)
        .attr("opacity", variant === "wireframe" ? 1.0 : 0.8);

    // markers – only drawn on the visible hemisphere
    const centre: [number, number] = [-rotation[0], -rotation[1]];
    for (const m of markers) {
      const lngLat: [number, number] = [m.coordinates[1], m.coordinates[0]];
      if (d3.geoDistance(lngLat, centre) > Math.PI / 2 - 0.05) continue;
      const xy = projection(lngLat);
      if (!xy) continue;
      const g = svg.append("g").attr("transform", `translate(${xy[0]},${xy[1]})`);
      g.append("circle").attr("r", 11).attr("fill", markerColor).attr("opacity", 0.18);
      g.append("circle").attr("r", 5).attr("fill", markerColor).attr("stroke", "#fff").attr("stroke-width", 2);
      if (m.label)
        g.append("text")
          .text(m.label)
          .attr("x", 12)
          .attr("y", 4)
          .attr("font-size", 12)
          .attr("font-weight", 600)
          .attr("fill", "var(--color-ink)");
    }
  }, [
    worldData,
    progress,
    rotation,
    isVisible,
    finalWidth,
    finalHeight,
    strokeColor,
    strokeWidth,
    graticuleColor,
    graticuleOpacity,
    sphereOutlineColor,
    sphereOutlineWidth,
    showGraticule,
    defaultCountryFillColor,
    countryHoverColor,
    variant,
    scale,
    defaultBackgroundColor,
    useResponsive,
    dimensions.width,
    markers,
    markerColor,
  ]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <svg
        ref={svgRef}
        width={finalWidth}
        height={finalHeight}
        aria-hidden
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerLeave={stopDragging}
        className={cn("touch-pan-y", useResponsive && "h-full w-full transition-opacity duration-1000")}
        style={{
          cursor: enableInteraction ? (isDragging ? "grabbing" : "grab") : "default",
          opacity: useResponsive ? (dimensions.width > 0 ? 1 : 0) : 1,
        }}
      />
    </div>
  );
}
/* ------------------------------------------------------------------ */
/* Contact section: message form + office card with the globe          */
/* ------------------------------------------------------------------ */

export interface ContactOffice {
  name: string;
  lines: string[];
  support?: string;
  rating?: number;
  mapsUrl: string;
}

interface ContactWithGlobeProps {
  className?: string;
  /** WhatsApp number in international format without "+" (e.g. 971506771216) – enables "Send on WhatsApp" */
  whatsappNumber?: string;
  /** e-mail address for "Send by email" */
  email?: string;
  /** page URL appended to the message so the team knows where it came from */
  pageUrl?: string;
  office: ContactOffice;
  /** optional link under the office card (e.g. delivery areas) */
  extraLink?: { href: string; label: string };
  markers?: GlobeMarker[];
}

const TOPICS = [
  { label: "Booking", icon: CalendarCheck },
  { label: "Prices", icon: Tag },
  { label: "Delivery", icon: Truck },
  { label: "Documents", icon: FileText },
  { label: "Other", icon: Ellipsis },
] as const;

type FieldKey = "name" | "phone" | "email" | "message";

/* Floating-label field: the label sits inside the field and moves up when the field has focus or a value.
   placeholder=" " is needed for the :placeholder-shown trick – the visible hint is the label itself. */
function FloatField({
  id,
  label,
  optional,
  icon: Icon,
  invalid,
  multiline,
  ...props
}: {
  id: string;
  label: string;
  optional?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  invalid?: boolean;
  multiline?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const base = cn(
    "peer w-full rounded-2xl border bg-canvas pr-4 pl-11 text-base text-ink outline-none placeholder:text-transparent transition-[background-color,border-color,box-shadow] duration-200 hover:bg-brand-50 focus:bg-white focus:ring-4 sm:text-sm",
    invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-transparent focus:border-brand-500 focus:ring-accent-500/25",
  );
  const shared = { id, placeholder: " ", "aria-invalid": invalid || undefined, ...props };
  return (
    <div className="relative">
      {multiline ? (
        <textarea {...(shared as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} className={cn(base, "min-h-36 resize-y pt-7 pb-3")} />
      ) : (
        <input {...(shared as React.InputHTMLAttributes<HTMLInputElement>)} className={cn(base, "h-14 pt-5 pb-1.5")} />
      )}
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute left-11 top-2 text-xs font-medium text-muted transition-all duration-200 peer-focus:text-xs peer-focus:text-brand-600",
          multiline
            ? "peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2"
            : "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:translate-y-0",
        )}
      >
        {label}
        {optional && <span className="font-normal text-muted/80"> (optional)</span>}
      </label>
      <Icon
        className={cn(
          "pointer-events-none absolute left-4 size-4.5 text-muted transition-colors duration-200 peer-focus:text-brand-600",
          multiline ? "top-4" : "top-1/2 -translate-y-1/2",
        )}
      />
    </div>
  );
}

export default function ContactWithGlobe({
  className,
  whatsappNumber,
  email,
  pageUrl,
  office,
  extraLink,
  markers = [{ coordinates: [25.2048, 55.2708], label: "Dubai" }],
}: ContactWithGlobeProps) {
  const id = React.useId();
  const [form, setForm] = useState<Record<FieldKey, string>>({ name: "", phone: "", email: "", message: "" });
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<{ field: FieldKey; msg: string } | null>(null);
  const set = (k: FieldKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (error?.field === k) setError(null);
  };

  const body = [
    "Hello Aldy Rent A Car,",
    ...(topic ? [`Topic: ${topic}`] : []),
    form.message.trim(),
    "",
    `Name: ${form.name.trim() || "____"}`,
    ...(form.phone.trim() ? [`Phone: ${form.phone.trim()}`] : []),
    ...(form.email.trim() ? [`Email: ${form.email.trim()}`] : []),
    ...(pageUrl ? [`Sent from: ${pageUrl}`] : []),
  ].join("\n");

  const validate = (): { field: FieldKey; msg: string } | null => {
    if (!form.name.trim()) return { field: "name", msg: "Please enter your name." };
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return { field: "email", msg: "Please check your email address." };
    if (!form.message.trim()) return { field: "message", msg: "Please write a short message." };
    return null;
  };

  const check = () => {
    const v = validate();
    setError(v);
    if (v) document.getElementById(`${id}-${v.field}`)?.focus();
    return !v;
  };

  const sendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (check() && whatsappNumber) window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
  };

  const sendEmail = () => {
    if (!check() || !email) return;
    const subject = `${topic ? `${topic} – ` : ""}Enquiry from ${form.name.trim()}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const hasDraft = Boolean(form.name.trim() || form.message.trim() || topic);
  const fieldProps = (k: FieldKey) => ({
    id: `${id}-${k}`,
    value: form[k],
    onChange: set(k),
    invalid: error?.field === k,
    "aria-describedby": error?.field === k ? `${id}-error` : undefined,
  });

  return (
    <section className={cn("container-x", className)}>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
        {/* ---------------- form ---------------- */}
        <form
          onSubmit={sendWhatsApp}
          noValidate
          aria-labelledby={`${id}-title`}
          className="relative flex flex-col gap-7 overflow-hidden rounded-[2rem] border border-line bg-white p-5 shadow-card sm:p-8 lg:col-span-3"
        >
          {/* thin accent line along the top edge */}
          <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-accent-500 via-accent-500/60 to-transparent" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow">Send a message</p>
              <h2 id={`${id}-title`} className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                Tell us what you need
              </h2>
              <p className="mt-2 max-w-md text-sm text-pretty text-muted">Your message opens in WhatsApp (or your email app) ready to send – nothing is stored on this website.</p>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-[#eef7f1] px-3 py-1.5 text-xs font-semibold text-wa">
              <WhatsAppIcon className="size-3.5" /> Opens in WhatsApp
            </span>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">
              What is it about? <span className="font-normal text-muted">(optional)</span>
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {TOPICS.map(({ label, icon: Icon }) => (
                <label
                  key={label}
                  className="group flex cursor-pointer items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2.5 text-sm font-medium text-ink transition-[background-color,border-color,transform] duration-200 select-none hover:-translate-y-px hover:border-brand-300 has-checked:border-brand-600 has-checked:bg-brand-600 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-500 sm:flex-col sm:gap-1.5 sm:py-3.5"
                >
                  <input type="radio" name={`${id}-topic`} value={label} checked={topic === label} onChange={() => setTopic(label)} className="sr-only" />
                  <Icon className="size-4.5 text-muted transition-colors group-has-checked:text-accent-500" aria-hidden />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FloatField label="Full name" icon={UserRound} type="text" autoComplete="name" required {...fieldProps("name")} />
              <FloatField label="Phone" optional icon={Phone} type="tel" autoComplete="tel" {...fieldProps("phone")} />
            </div>
            <FloatField label="Email" optional icon={Mail} type="email" autoComplete="email" {...fieldProps("email")} />
            <FloatField label="Which car, which dates, and where?" icon={MessageSquareText} multiline rows={5} required {...fieldProps("message")} />
          </div>

          <div aria-live="polite" className="empty:-mt-7">
            {error && (
              <p id={`${id}-error`} className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error.msg}
              </p>
            )}
          </div>

          {/* live preview of what will be sent */}
          {hasDraft && (
            <div className="rounded-2xl bg-canvas p-4">
              <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Preview</p>
              <div className="mt-3 ml-auto w-fit max-w-[92%] rounded-2xl rounded-tr-sm bg-[#dcf3e3] px-4 py-3 text-sm leading-6 whitespace-pre-line text-ink shadow-sm">
                {body.replace(/\nSent from: .*$/, "")}
                <span className="mt-1 flex justify-end text-wa" aria-hidden>
                  <CheckCheck className="size-4" />
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {whatsappNumber && (
              <Button type="submit" className="group h-13 w-full gap-2 rounded-full bg-wa px-8 text-base font-semibold text-white shadow-[0_10px_24px_-12px_rgb(15_122_64/0.7)] hover:-translate-y-px hover:bg-wa-dark sm:w-auto">
                <WhatsAppIcon className="size-5" /> Send on WhatsApp
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Button>
            )}
            {email && (
              <Button type="button" variant="ghost" onClick={sendEmail} className="h-13 w-full gap-2 rounded-full px-6 text-sm font-semibold text-ink hover:bg-brand-50 sm:w-auto">
                <Mail className="size-4" /> Send by email instead
              </Button>
            )}
          </div>
        </form>

        {/* ---------------- office card ---------------- */}
        <aside aria-labelledby={`${id}-office`} className="overflow-hidden rounded-[2rem] border border-line bg-white shadow-card lg:col-span-2">
          <div className="relative h-56 overflow-hidden bg-canvas text-brand-300">
            <GlobeWireframe
              className="absolute top-3 left-1/2 aspect-square w-[min(26rem,120%)] -translate-x-1/2"
              variant="wireframesolid"
              // centre slightly south of Dubai so the pin sits in the visible upper half of the globe
              rotateToLocation={[-12, 55.27]}
              autoRotate
              autoRotateSpeed={0.08}
              strokeWidth={0.6}
              graticuleOpacity={0.12}
              markers={markers}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-white to-transparent" />
          </div>

          <div className="flex flex-col gap-5 p-6 sm:p-8">
            <div>
              <h2 id={`${id}-office`} className="flex items-center gap-2 text-xl font-bold">
                <MapPin className="size-5 text-accent-700" aria-hidden /> Our office
              </h2>
              <address className="mt-3 text-sm leading-6 text-muted not-italic">
                <span className="font-semibold text-ink">{office.name}</span>
                {office.lines.map((l) => (
                  <React.Fragment key={l}>
                    <br />
                    {l}
                  </React.Fragment>
                ))}
              </address>
            </div>

            {(office.support || office.rating) && (
              <ul className="flex flex-col gap-2.5 border-t border-line pt-5 text-sm">
                {office.support && (
                  <li className="flex items-center gap-2.5 text-ink">
                    <Clock className="size-4 shrink-0 text-muted" aria-hidden /> {office.support}
                  </li>
                )}
                {office.rating && (
                  <li className="flex items-center gap-2.5 text-ink">
                    <Star className="size-4 shrink-0 fill-accent-500 text-accent-500" aria-hidden /> {office.rating} rating on Google
                  </li>
                )}
              </ul>
            )}

            <div className="flex flex-col gap-3">
              <a href={office.mapsUrl} target="_blank" rel="noopener" className="btn-primary w-full justify-center">
                <Navigation className="size-4" aria-hidden /> Get directions
              </a>
              {extraLink && (
                <a
                  href={extraLink.href}
                  className="group inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline"
                >
                  {extraLink.label}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
