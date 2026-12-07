"use client";

import { useId } from "react";

type StudyHourglassProps = {
  elapsedSeconds: number;
  running: boolean;
};

export default function StudyHourglass({
  elapsedSeconds,
  running,
}: StudyHourglassProps) {
  const id = useId();

  const cycleDuration = 300;
  const progress =
    (elapsedSeconds % cycleDuration) / cycleDuration;

  const topSand = 1 - progress;
  const bottomSand = progress;

  return (
    <div className="mx-auto w-full max-w-[260px]">

      <svg
        viewBox="0 0 240 300"
        className="h-auto w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`${id}-wood`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#B98A60" />
            <stop offset="100%" stopColor="#795136" />
          </linearGradient>

          <linearGradient
            id={`${id}-sand`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#E3B879" />
            <stop offset="100%" stopColor="#B77B43" />
          </linearGradient>

          <clipPath id={`${id}-top`}>
            <path
              d="M60 35
                 H180
                 C180 92 144 124 125 145
                 H115
                 C96 124 60 92 60 35Z"
            />
          </clipPath>

          <clipPath id={`${id}-bottom`}>
            <path
              d="M115 155
                 H125
                 C144 176 180 208 180 265
                 H60
                 C60 208 96 176 115 155Z"
            />
          </clipPath>
        </defs>

        {/* Glass body */}

        <path
          d="M60 35
             H180
             C180 92 144 124 125 145
             Q120 150 125 155
             C144 176 180 208 180 265
             H60
             C60 208 96 176 115 155
             Q120 150 115 145
             C96 124 60 92 60 35Z"
          fill="var(--elevit-ivory)"
          fillOpacity="0.45"
          stroke="var(--elevit-graphite)"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />

        {/* Upper sand */}

        <g clipPath={`url(#${id}-top)`}>
          <rect
            x="55"
            y={145 - topSand * 95}
            width="130"
            height={topSand * 95}
            fill={`url(#${id}-sand)`}
            className="motion-safe:transition-all motion-safe:duration-700"
          />
        </g>

        {/* Lower sand */}

        <g clipPath={`url(#${id}-bottom)`}>
          <path
            d={`M60 265
                Q90 ${265 - bottomSand * 25}
                120 ${265 - bottomSand * 105}
                Q150 ${265 - bottomSand * 25}
                180 265Z`}
            fill={`url(#${id}-sand)`}
            className="motion-safe:transition-all motion-safe:duration-700"
          />
        </g>

        {/* Falling grains */}

        {running && (
          <g>
            {[0, 1, 2, 3, 4, 5].map((grain) => (
              <circle
                key={grain}
                cx={119 + (grain % 3)}
                cy={151}
                r={1.5}
                fill="#C58C50"
                className="elevit-sand-grain"
                style={{
                  animationDelay: `${grain * -0.22}s`,
                }}
              />
            ))}
          </g>
        )}

        {/* Glass reflections */}

        <path
          d="M73 47 Q72 98 108 132"
          fill="none"
          stroke="white"
          strokeOpacity="0.5"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          d="M73 253 Q73 205 106 170"
          fill="none"
          stroke="white"
          strokeOpacity="0.4"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Wooden frame */}

        <rect
          x="45"
          y="20"
          width="150"
          height="17"
          rx="5"
          fill={`url(#${id}-wood)`}
        />

        <rect
          x="45"
          y="265"
          width="150"
          height="17"
          rx="5"
          fill={`url(#${id}-wood)`}
        />

        <rect
          x="53"
          y="14"
          width="134"
          height="8"
          rx="3"
          fill="#B98A60"
        />

        <rect
          x="53"
          y="281"
          width="134"
          height="6"
          rx="3"
          fill="#B98A60"
        />
      </svg>

      <style jsx>{`
        .elevit-sand-grain {
          animation: sandFall 1.4s linear infinite;
        }

        @keyframes sandFall {
          0% {
            transform: translateY(0);
            opacity: 0;
          }

          15% {
            opacity: 1;
          }

          85% {
            opacity: 1;
          }

          100% {
            transform: translateY(102px);
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .elevit-sand-grain {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}