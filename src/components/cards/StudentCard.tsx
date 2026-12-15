import { useState } from "react";
import { Avatar } from "@/components/common/Avatar";
import { cn } from "@/lib/utils";
import type { Student } from "@/types";

/**
 * A student: photo (or initials), name, year and department. Nothing else, and no profile link.
 * tone="section" is the home students section card (see PhotoCard).
 */
export function StudentCard({ student, className, tone = "theme" }: { student: Student; className?: string; tone?: "theme" | "section" }) {
  if (tone === "section") return <PhotoCard student={student} className={className} />;
  return (
    <article className={cn("flex h-full flex-col items-center rounded-xl border border-line bg-white px-5 py-7 text-center", className)}>
      <Avatar initials={student.initials} hue={student.hue} src={student.photo} size="lg" className="size-24 text-2xl ring-4 ring-sand" />
      <h3 className="mt-5 text-lg leading-snug font-semibold text-ink">{student.name}</h3>
      <p className="mt-1.5 text-sm font-medium text-clay">{student.year}</p>
      <p className="mt-0.5 text-sm leading-snug text-muted">{student.department}</p>
    </article>
  );
}

/** Top edge of the black panel: clear at the top, solid black 2.5rem down. */
const FADE = "linear-gradient(to bottom, transparent 0, #000 2.5rem)";

/** Every face's centre sits this far down the card, in card widths (same level on every card). */
const FACE_Y = 0.47;
/** Faces are shown at least this tall, in card widths (the 2nd-year photos' typical size). */
const FACE_SIZE = 0.42;
/** Space kept above the top of the hair, in card widths. */
const HEADROOM = 0.02;
/** The chin never goes lower than this, in card widths, so it stays clear of the black panel's fade. */
const CHIN_MAX = 0.72;
/** A close-up photo (face.zoomOut) is shown smaller, so its face is at most this tall, in card widths. */
const MAX_FACE = 0.5;

/**
 * Places the photo so the face lands at FACE_Y: scaled evenly (never stretched), never smaller than the
 * card's width and never leaving a gap at the top or sides. A lifted photo can stop short of the card's
 * bottom; that strip is always under the solid black panel, so nothing shows there.
 * A close-up (face.zoomOut) is shown smaller, narrower than the card: the thin strips left at its sides
 * are filled with mirror images of the photo (`sides`), so its own background carries on, sharp, to the edges.
 * Without face data the photo simply covers the card from the top.
 */
function framePhoto(face: Student["face"]) {
  if (!face) return undefined;
  const shrink = Boolean(face.zoomOut) && face.size > MAX_FACE;
  const scale = Math.max(shrink ? MAX_FACE / face.size : 1, FACE_SIZE / face.size, FACE_Y / (face.aspect * face.y));
  // Hair reaches up to about one face-height above the face centre. A very large face drops just enough
  // to keep HEADROOM clear above the hair, but never so far that the chin passes CHIN_MAX: keeping the
  // face clear of the panel wins over hair room. Every other face stays exactly at FACE_Y.
  const centre = Math.min(Math.max(FACE_Y, HEADROOM + scale * face.size), CHIN_MAX - (scale * face.size) / 2);
  const top = Math.min(0, centre - scale * face.aspect * face.y);
  const left = scale < 1 ? 0.5 - scale * face.x : Math.min(0, Math.max(1 - scale, 0.5 - scale * face.x));
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
  // margin-top in % is a share of the card's width, the same unit as the face numbers.
  const at = (x: number) => ({ width: pct(scale), left: pct(x), marginTop: pct(top), maxWidth: "none" });
  return {
    style: at(left),
    // Mirror images butted against the photo's left and right edges (only when it is narrower than the card).
    sides: scale < 1 ? [at(left - scale), at(left + scale)] : [],
  };
}

/**
 * Home students section card: the photo covers the whole card (3:4 portrait, cropped from the
 * bottom, never stretched). A black panel over the lower part, flush with the card's edges
 * and fading in at the top, holds the name and
 * department (centred), then the year (bottom left) and the LinkedIn logo (bottom right), in white.
 * Without a photo the card shows the initials on a coloured background.
 */
function PhotoCard({ student, className }: { student: Student; className?: string }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = student.photo && !failed;
  const frame = framePhoto(student.face);
  return (
    <article
      data-student-card
      className={cn("relative aspect-[3/4] overflow-hidden rounded-2xl shadow-[0_14px_34px_-20px_rgb(0_0_0/0.6)]", className)}
      style={{ background: `hsl(${student.hue} 38% 30%)` }}
    >
      <span aria-hidden className="absolute inset-x-0 top-[30%] text-center font-display text-5xl font-bold tracking-tight text-white/90">
        {student.initials}
      </span>
      {showPhoto &&
        frame?.sides.map((side, i) => (
          <img key={i} aria-hidden src={student.photo} alt="" loading="lazy" decoding="async" style={side} className="absolute top-0 h-auto -scale-x-100" />
        ))}
      {showPhoto && (
        <img
          src={student.photo}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          style={frame?.style}
          className={cn("absolute", frame ? "top-0 h-auto" : "inset-0 size-full object-cover object-top")}
        />
      )}
      {/*
        Black panel, flush with the card's sides and bottom (the card's rounded corners clip it).
        The black layer reaches 2.5rem above the text and fades in from fully clear at its top edge,
        so there is no hard line; the text sits on top of it, unmasked.
      */}
      <div data-student-panel className="absolute inset-x-0 bottom-0 flex flex-col px-4 pt-1 pb-3.5 text-center text-white sm:px-5">
        <div
          aria-hidden
          className="absolute inset-x-0 -top-10 bottom-0 bg-black"
          style={{ maskImage: FADE, WebkitMaskImage: FADE }}
        />
        <h3 className="relative text-[15px] leading-snug font-bold text-white sm:text-[17px]">{student.name}</h3>
        <p className="relative mt-0.5 text-xs leading-snug text-white/85 sm:text-[13px]">{student.department}</p>
        <div className="relative mt-auto flex items-center justify-between gap-2 pt-2.5">
          <p className="text-xs font-medium whitespace-nowrap text-white sm:text-[13px]">{student.year}</p>
          <LinkedInBadge href={student.linkedin} name={student.name} />
        </div>
      </div>
    </article>
  );
}

/**
 * The LinkedIn logo: the official wordmark ("Linked" plus the rounded "in" box), from
 * Wikimedia Commons, File:LinkedIn_2021.svg. "Linked" is white (LinkedIn's reversed form for photos
 * and dark backgrounds); the box keeps LinkedIn blue #0A66C2 with a white "in".
 * With an href it opens the profile in a new tab; without one (as now) it is a plain logo and does not navigate.
 */
function LinkedInBadge({ href, name }: { href?: string; name: string }) {
  const logo = (
    <svg viewBox="0 0 84 21" className="block h-3 w-auto sm:h-[15px]" aria-hidden>
      <path
        fill="#fff"
        d="M82.479 0H64.583C63.727 0 63 .677 63 1.511v17.977C63 20.323 63.477 21 64.333 21h17.896C83.086 21 84 20.323 84 19.488V1.511C84 .677 83.336 0 82.479 0"
      />
      <path
        fill="#0A66C2"
        fillRule="evenodd"
        d="M82.479 0H64.583C63.727 0 63 .677 63 1.511v17.977C63 20.323 63.477 21 64.333 21h17.896C83.086 21 84 20.323 84 19.488V1.511C84 .677 83.336 0 82.479 0ZM71 8h2.827v1.441h.031c.431-.777 1.704-1.566 3.278-1.566C80.157 7.875 81 9.479 81 12.45V18h-3v-5.003C78 11.667 77.469 10.5 76.227 10.5 74.719 10.5 74 11.521 74 13.197V18h-3Zm-5 10h3V8h-3Zm3.375-13.5a1.8745 1.8745 0 1 1-3.749.001 1.8745 1.8745 0 0 1 3.749-.001Z"
      />
      <path
        fill="#fff"
        d="M60 18h-2.8v-1.191h-.03c-.623.722-1.705 1.316-3.539 1.316-2.5 0-4.653-1.881-4.653-5.114 0-3.08 2.122-5.136 4.747-5.136 1.625 0 2.634.578 3.245 1.316H57V3h3Zm-5.521-7.875c-1.715 0-2.679 1.223-2.679 2.849 0 1.627.964 2.901 2.679 2.901 1.717 0 2.721-1.241 2.721-2.901 0-1.706-1.004-2.849-2.721-2.849Zm-6.818 6.264c-.708.917-2.166 1.736-4.52 1.736-3.14 0-5.14-2.08-5.14-5.347 0-2.903 1.811-4.903 5.228-4.903 2.951 0 4.771 1.938 4.771 5.347 0 .34-.055.678-.055.678h-7.114l.017.309c.197.862.848 1.916 2.342 1.916 1.304 0 2.198-.701 2.602-1.25l1.87 1.514Zm-2.548-4.39c.02-1.054-.754-2.124-1.974-2.124-1.452 0-2.227 1.134-2.308 2.125h4.282ZM38 8h-3.5L31 12V3h-3v15h3v-5l3.699 5h3.542L34 12.533ZM16 8h2.827v1.441h.031c.431-.777 1.704-1.566 3.278-1.566C25.157 7.875 26 9.792 26 12.45V18h-3v-5.003c0-1.472-.531-2.497-1.773-2.497C19.719 10.5 19 11.694 19 13.197V18h-3Zm-5 10h3V8h-3Zm1.501-11.7a1.8 1.8 0 1 0 0-3.599 1.8 1.8 0 0 0 0 3.599ZM3 3H0v15h9v-3H3Z"
      />
    </svg>
  );
  if (!href) return <span role="img" aria-label="LinkedIn" className="block">{logo}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on LinkedIn`} className="block transition-opacity hover:opacity-85">
      {logo}
    </a>
  );
}
