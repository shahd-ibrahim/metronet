import { useId } from "react";

type Props = {
  className?: string;
  showText?: boolean;
  showTagline?: boolean;
};

/** شعار ميترو نت مرسوماً بـ SVG (حرفا M و N مع مدار الإشارة وموجات الواي فاي) */
export function LogoMark({ className = "h-10 w-auto" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 124 96" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`m-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00a2ff" />
          <stop offset="1" stopColor="#0047c2" />
        </linearGradient>
        <linearGradient id={`n-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a3aec0" />
          <stop offset="1" stopColor="#4a5466" />
        </linearGradient>
        <linearGradient id={`o-${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0047c2" />
          <stop offset="1" stopColor="#00e5ff" />
        </linearGradient>
      </defs>
      <g transform="translate(0,6)">
        <path
          fill={`url(#n-${id})`}
          d="M60 82 L70 36 L82 36 L94 62 L100 36 L112 36 L102 82 L90 82 L78 56 L72 82 Z"
        />
        <path
          fill={`url(#m-${id})`}
          d="M8 82 L20 22 L34 22 L44 52 L62 22 L76 22 L64 82 L52 82 L59 48 L46 70 L38 70 L30 48 L22 82 Z"
        />
        <path
          fill="none"
          stroke={`url(#o-${id})`}
          strokeWidth="4"
          strokeLinecap="round"
          d="M6 80 C 30 96, 92 72, 110 34"
        />
      </g>
      <circle cx="104" cy="24" r="4.5" fill="#00e5ff" />
      <g fill="none" stroke="#0088ff" strokeWidth="3.5" strokeLinecap="round">
        <path d="M97 17 Q104 10 111 17" />
        <path d="M92 12 Q104 1 116 12" />
      </g>
    </svg>
  );
}

export default function Logo({ className = "", showText = true, showTagline = false }: Props) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`} dir="ltr">
      <LogoMark className="h-10 w-auto drop-shadow-[0_0_12px_rgba(0,136,255,0.45)]" />
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-[0.18em]">
            <span className="text-white">METRO</span>{" "}
            <span className="text-electric">NET</span>
          </span>
          {showTagline && (
            <span className="mt-1 text-[11px] font-medium tracking-wide text-slate-400" dir="rtl">
              نربطك بالعالم
            </span>
          )}
        </div>
      )}
    </div>
  );
}
