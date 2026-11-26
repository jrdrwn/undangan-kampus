import type { ThemeKey } from "@/lib/themes";

/**
 * Ornamen SVG kurasi per tema (inline SVG ringan <4KB, 0 external request):
 * - terang-resmi  : Botanical Line-Art (sulur daun sudut, mahkota botanical, segel bundar)
 * - gelap-resmi   : Art Deco Gala (sunburst kipas emas, stepped corners, crest berlian)
 * - kampus-hangat : Academic Heritage (laurel wreath daun salam, perisai kampus, bintang)
 */

export function ThemeCornerOrnaments({
  tema,
  color,
}: {
  tema: ThemeKey;
  color: string;
}) {
  if (tema === "gelap-resmi") {
    // Stepped Art Deco double-corner brackets
    const cornerSvg = (
      <svg viewBox="0 0 48 48" className="h-10 w-10 sm:h-12 sm:w-12" fill="none">
        <path
          d="M2 46V2H46M2 14H14V2M8 46V8H46"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <rect
          x="13"
          y="13"
          width="5"
          height="5"
          transform="rotate(45 15.5 15.5)"
          fill="currentColor"
          opacity="0.7"
        />
      </svg>
    );
    return (
      <div style={{ color }} aria-hidden="true">
        <span className="pointer-events-none absolute top-2.5 left-2.5 opacity-85">
          {cornerSvg}
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 -scale-x-100 opacity-85">
          {cornerSvg}
        </span>
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 -scale-y-100 opacity-85">
          {cornerSvg}
        </span>
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 -scale-x-100 -scale-y-100 opacity-85">
          {cornerSvg}
        </span>
      </div>
    );
  }

  if (tema === "kampus-hangat") {
    // Vintage corner flourishes with diamond dot
    const vintageCorner = (
      <svg viewBox="0 0 44 44" className="h-9 w-9 sm:h-11 sm:w-11" fill="none">
        <path
          d="M3 41C3 20 14 9 35 3M11 33C11 20 18 13 31 11"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <circle cx="9" cy="9" r="2.2" fill="currentColor" opacity="0.75" />
      </svg>
    );
    return (
      <div style={{ color }} aria-hidden="true">
        <span className="pointer-events-none absolute top-3 left-3 opacity-65">
          {vintageCorner}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 -scale-x-100 opacity-65">
          {vintageCorner}
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3 -scale-y-100 opacity-65">
          {vintageCorner}
        </span>
        <span className="pointer-events-none absolute right-3 bottom-3 -scale-x-100 -scale-y-100 opacity-65">
          {vintageCorner}
        </span>
      </div>
    );
  }

  // terang-resmi: Delicate Botanical Leaf Corner Sprigs (bottom corners for arch cover, all 4 for sheet)
  const leafSprig = (
    <svg viewBox="0 0 56 56" className="h-11 w-11 sm:h-12 sm:w-12" fill="none">
      <path
        d="M6 50C12 34 26 18 48 10"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M16 36C12 28 14 21 20 18C22 25 21 31 16 36Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M27 25C25 17 29 11 36 10C35 17 32 22 27 25Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M22 38C29 36 35 38 38 43C31 44 26 42 22 38Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
    </svg>
  );
  return (
    <div style={{ color }} aria-hidden="true">
      <span className="pointer-events-none absolute bottom-3 left-3 opacity-55">
        {leafSprig}
      </span>
      <span className="pointer-events-none absolute right-3 bottom-3 -scale-x-100 opacity-55">
        {leafSprig}
      </span>
    </div>
  );
}

export function ThemeHeaderCrown({
  tema,
  color,
}: {
  tema: ThemeKey;
  color: string;
}) {
  if (tema === "gelap-resmi") {
    // Art Deco Sunburst Fan Crown
    return (
      <div className="mx-auto mb-3 flex justify-center" style={{ color }} aria-hidden="true">
        <svg viewBox="0 0 160 40" className="h-8 w-36" fill="none">
          <path d="M10 36H150" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <path d="M80 36V6M80 36L56 12M80 36L104 12M80 36L36 22M80 36L124 22" stroke="currentColor" strokeWidth="1" opacity="0.7" />
          <path d="M52 36A28 28 0 0 1 108 36" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="80" cy="6" r="2.5" fill="currentColor" />
        </svg>
      </div>
    );
  }

  if (tema === "kampus-hangat") {
    // Academic Laurel Wreath Arch
    return (
      <div className="mx-auto mb-3 flex justify-center" style={{ color }} aria-hidden="true">
        <svg viewBox="0 0 160 36" className="h-8 w-36" fill="none">
          <path
            d="M24 28C40 28 54 20 68 10M136 28C120 28 106 20 92 10"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path d="M40 24C36 18 39 14 45 15C46 20 44 23 40 24Z" stroke="currentColor" strokeWidth="1" />
          <path d="M54 18C51 12 54 8 60 10C60 15 58 17 54 18Z" stroke="currentColor" strokeWidth="1" />
          <path d="M120 24C124 18 121 14 115 15C114 20 116 23 120 24Z" stroke="currentColor" strokeWidth="1" />
          <path d="M106 18C109 12 106 8 100 10C100 15 102 17 106 18Z" stroke="currentColor" strokeWidth="1" />
          <path d="M80 4L83 11L90 14L83 17L80 24L77 17L70 14L77 11L80 4Z" fill="currentColor" opacity="0.85" />
        </svg>
      </div>
    );
  }

  // terang-resmi: Botanical Floral Crest
  return (
    <div className="mx-auto mb-3 flex justify-center" style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 160 34" className="h-7 w-36" fill="none">
        <path
          d="M18 18C38 18 54 14 70 17M142 18C122 18 106 14 90 17"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.7"
        />
        <path
          d="M46 15C44 9 49 6 55 9C53 14 50 15 46 15ZM114 15C116 9 111 6 105 9C107 14 110 15 114 15Z"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M80 6C82.5 12 85 14.5 91 17C85 19.5 82.5 22 80 28C77.5 22 75 19.5 69 17C75 14.5 77.5 12 80 6Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
}

export function ThemeMonogramSeal({
  tema,
  initials,
  size = "md",
}: {
  tema: ThemeKey;
  initials: string;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-12 w-12 text-sm" : "h-16 w-16 text-lg";

  if (tema === "gelap-resmi") {
    // Art Deco Diamond Crest
    return (
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center" aria-hidden="true">
        <span
          className="absolute h-12 w-12 rotate-45 border"
          style={{ borderColor: "var(--cover-accent)" }}
        />
        <span
          className="absolute h-10 w-10 rotate-45 border opacity-55"
          style={{ borderColor: "var(--cover-accent)" }}
        />
        <span
          className="relative font-editorial text-sm font-semibold tracking-[0.18em]"
          style={{ color: "var(--cover-accent)" }}
        >
          {initials}
        </span>
      </div>
    );
  }

  if (tema === "kampus-hangat") {
    // Heritage Academic Shield Crest with side laurel sprigs
    return (
      <div className="relative mx-auto flex h-16 w-28 items-center justify-center" aria-hidden="true">
        <svg
          viewBox="0 0 120 74"
          className="h-full w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ color: "var(--cover-accent)" }}
        >
          {/* Left & right laurel arcs */}
          <path d="M22 56C10 44 10 24 22 14" stroke="currentColor" strokeWidth="1" opacity="0.65" />
          <path d="M98 56C110 44 110 24 98 14" stroke="currentColor" strokeWidth="1" opacity="0.65" />
          {/* Shield */}
          <path
            d="M60 4L86 14V34C86 50 75 62 60 69C45 62 34 50 34 34V14L60 4Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M60 9L81 17.5V34C81 47.5 72 57.5 60 63C48 57.5 39 47.5 39 34V17.5L60 9Z"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="2 2"
            opacity="0.65"
          />
        </svg>
        <span
          className="absolute font-editorial text-sm font-semibold tracking-[0.14em]"
          style={{ color: "var(--cover-accent)" }}
        >
          {initials}
        </span>
      </div>
    );
  }

  // terang-resmi: Classic Botanical Circle Seal
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <svg
        viewBox="0 0 80 18"
        className="mb-2 h-3.5 w-16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ color: "var(--cover-accent)" }}
      >
        <path
          d="M2 9H28M52 9H78M40 2C42 6 45 7 49 9C45 11 42 12 40 16C38 12 35 11 31 9C35 7 38 6 40 2Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>
      <div
        className={`mx-auto flex ${dim} items-center justify-center rounded-full border font-editorial tracking-[0.14em]`}
        style={{
          borderColor: "var(--cover-accent)",
          color: "var(--cover-accent)",
          boxShadow: "inset 0 0 0 3px transparent, inset 0 0 0 4px var(--cover-hairline)",
        }}
      >
        {initials}
      </div>
    </div>
  );
}

export function ThemeSectionDivider({ tema }: { tema: ThemeKey }) {
  if (tema === "gelap-resmi") {
    return (
      <div className="my-10 flex items-center justify-center gap-3" aria-hidden="true">
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-px w-full" style={{ backgroundColor: "var(--hairline)" }} />
          <span className="h-px w-full opacity-50" style={{ backgroundColor: "var(--gold)" }} />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1 w-1 rotate-45" style={{ backgroundColor: "var(--gold)" }} />
          <span className="h-2 w-2 rotate-45 border" style={{ borderColor: "var(--gold)" }} />
          <span className="h-1 w-1 rotate-45" style={{ backgroundColor: "var(--gold)" }} />
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-px w-full" style={{ backgroundColor: "var(--hairline)" }} />
          <span className="h-px w-full opacity-50" style={{ backgroundColor: "var(--gold)" }} />
        </div>
      </div>
    );
  }

  if (tema === "kampus-hangat") {
    return (
      <div className="my-10 flex items-center justify-center gap-3" aria-hidden="true">
        <span
          className="flex-1 border-t border-dashed"
          style={{ borderColor: "var(--border)" }}
        />
        <span className="text-xs tracking-[0.35em]" style={{ color: "var(--gold)" }}>
          ✦ ✦ ✦
        </span>
        <span
          className="flex-1 border-t border-dashed"
          style={{ borderColor: "var(--border)" }}
        />
      </div>
    );
  }

  return (
    <div className="my-10 flex items-center justify-center gap-4" aria-hidden="true">
      <span className="h-px flex-1" style={{ backgroundColor: "var(--hairline)" }} />
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        style={{ color: "var(--gold)" }}
      >
        <path
          d="M12 2C13.2 8.2 15.8 10.8 22 12C15.8 13.2 13.2 15.8 12 22C10.8 15.8 8.2 13.2 2 12C8.2 10.8 10.8 8.2 12 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <span className="h-px flex-1" style={{ backgroundColor: "var(--hairline)" }} />
    </div>
  );
}

export function ArtDecoCorners({ color }: { color: string }) {
  return (
    <>
      <span
        className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2"
        style={{ borderColor: color }}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2"
        style={{ borderColor: color }}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2"
        style={{ borderColor: color }}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-2 bottom-2 h-4 w-4 border-r-2 border-b-2"
        style={{ borderColor: color }}
        aria-hidden="true"
      />
    </>
  );
}
