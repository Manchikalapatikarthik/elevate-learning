
import { ArrowUpRight } from "lucide-react";

/* ==========================================
   INSTAGRAM CONFIGURATION
========================================== */

const HANDLE = "elevateorbit.in";
const URL = `https://www.instagram.com/${HANDLE}/`;

/* ==========================================
   CUSTOM INSTAGRAM SVG ICON
========================================== */

type InstagramIconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

function InstagramIcon({
  size = 24,
  strokeWidth = 1.6,
  className,
}: InstagramIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5"
        ry="5"
      />

      <circle cx="12" cy="12" r="4" />

      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* ==========================================
   INSTAGRAM LINK COMPONENT
========================================== */

type Props = {
  variant?: "card" | "inline" | "icon";
};

export default function InstagramLink({
  variant = "inline",
}: Props) {

  const external = {
    href: URL,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label":
      "Follow ELEVIT on Instagram (opens in a new tab)",
  };

  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta";

  /* ==========================================
     FOOTER ICON
  ========================================== */

  if (variant === "icon") {
    return (
      <a
        {...external}
        title="Follow ELEVIT on Instagram"
        className={`inline-flex h-11 w-11 items-center justify-center border border-pencil text-terracotta hover:border-terracotta hover:bg-terracotta hover:text-white motion-safe:transition-colors motion-safe:duration-300 ${focus}`}
      >
        <InstagramIcon
          size={21}
          strokeWidth={1.6}
        />
      </a>
    );
  }

  /* ==========================================
     ABOUT PAGE LINK
  ========================================== */

  if (variant === "inline") {
    return (
      <a
        {...external}
        className={`elevit-link group inline-flex min-h-11 items-center gap-3 text-sm text-terracotta ${focus}`}
      >
        <InstagramIcon size={20} />

        <span>@{HANDLE}</span>

        <ArrowUpRight
          size={17}
          aria-hidden="true"
          className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
        />
      </a>
    );
  }

  /* ==========================================
     CONTACT PAGE CARD
  ========================================== */

  return (
    <a
      {...external}
      className={`group relative block border border-pencil bg-ivory p-6 hover:border-terracotta motion-safe:transition-colors motion-safe:duration-300 sm:p-8 ${focus}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[3px] bg-terracotta"
      />

      <div className="flex items-start gap-4 sm:gap-6">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-terracotta/30 bg-paper text-terracotta sm:h-16 sm:w-16">

          <InstagramIcon
            size={30}
            strokeWidth={1.5}
          />

        </div>

        <div className="min-w-0 flex-1">

          <p className="font-technical text-[10px] uppercase tracking-widest text-graphite">
            Find us on Instagram
          </p>

          <h3 className="mt-2 font-editorial text-2xl font-bold text-ink sm:text-3xl">
            ELEVIT.
          </h3>

          <p className="mt-2 break-all text-sm font-medium text-terracotta">
            @{HANDLE}
          </p>

          <p className="mt-3 text-sm leading-6 text-graphite">
            Our journey, beyond the website.
          </p>

        </div>

        <ArrowUpRight
          size={23}
          strokeWidth={1.5}
          aria-hidden="true"
          className="shrink-0 text-terracotta motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
        />

      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-pencil pt-5">

        <span className="text-sm font-medium text-terracotta">
          Follow our journey
        </span>

        <span className="font-editorial text-xs italic text-graphite sm:text-sm">
          Stay curious.
        </span>

      </div>
    </a>
  );
}
