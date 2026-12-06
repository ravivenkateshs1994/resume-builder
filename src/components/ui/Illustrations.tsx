import type { ReactNode, SVGProps } from "react";

/**
 * Small pastel illustrations for empty and error states. Pure inline SVG: decorative only
 * (aria-hidden), no network requests, and sized by the `className` the caller passes.
 */
type ArtProps = SVGProps<SVGSVGElement>;

const INK = "#181d27";
const PERI = "#eceffa";
const PERI_STRONG = "#cfd7f0";
const SAGE = "#e8f3ee";
const SAGE_STRONG = "#c3ddd0";
const CLAY = "#f8efea";
const CLAY_STRONG = "#e5cfc2";
const SKY = "#e9f3f8";
const CREAM = "#faf4e4";

function Frame(props: ArtProps & { children: ReactNode }) {
  const { children, ...rest } = props;
  return (
    <svg viewBox="0 0 240 180" fill="none" aria-hidden="true" focusable="false" {...rest}>
      {children}
    </svg>
  );
}

/** A stack of resume sheets with a spark: "nothing saved yet". */
export function EmptyDocsArt(props: ArtProps) {
  return (
    <Frame {...props}>
      <ellipse cx="120" cy="158" rx="82" ry="9" fill={PERI} />
      <g className="crp-art-float-slow">
        <rect x="52" y="46" width="92" height="108" rx="12" fill={CLAY} stroke={CLAY_STRONG} strokeWidth="2" transform="rotate(-8 98 100)" />
      </g>
      <g className="crp-art-float">
        <rect x="88" y="34" width="96" height="116" rx="12" fill={SAGE} stroke={SAGE_STRONG} strokeWidth="2" transform="rotate(6 136 92)" />
        <rect x="74" y="26" width="96" height="120" rx="12" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <circle cx="96" cy="52" r="9" fill={PERI_STRONG} />
        <rect x="112" y="46" width="42" height="6" rx="3" fill={INK} opacity="0.85" />
        <rect x="112" y="57" width="28" height="5" rx="2.5" fill={PERI_STRONG} />
        <rect x="86" y="76" width="72" height="5" rx="2.5" fill={PERI} />
        <rect x="86" y="88" width="60" height="5" rx="2.5" fill={PERI} />
        <rect x="86" y="100" width="68" height="5" rx="2.5" fill={PERI} />
        <rect x="86" y="118" width="34" height="9" rx="4.5" fill={SAGE_STRONG} />
        <rect x="124" y="118" width="26" height="9" rx="4.5" fill={CREAM} stroke="#ecdca8" />
      </g>
      <g className="crp-art-twinkle">
        <path d="M188 40l3.2 8.6L200 52l-8.8 3.4L188 64l-3.2-8.6L176 52l8.8-3.4z" fill={CREAM} stroke="#d9c06a" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
      <circle cx="46" cy="120" r="5" fill={SKY} stroke="#c4dce9" strokeWidth="2" />
    </Frame>
  );
}

/** A magnifier over a document: "no matches". */
export function NoResultsArt(props: ArtProps) {
  return (
    <Frame {...props}>
      <ellipse cx="120" cy="158" rx="74" ry="8" fill={PERI} />
      <g className="crp-art-float-slow">
        <rect x="58" y="30" width="96" height="120" rx="12" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <rect x="74" y="52" width="48" height="6" rx="3" fill={INK} opacity="0.85" />
        <rect x="74" y="68" width="64" height="5" rx="2.5" fill={PERI} />
        <rect x="74" y="80" width="56" height="5" rx="2.5" fill={PERI} />
        <rect x="74" y="92" width="62" height="5" rx="2.5" fill={PERI} />
        <rect x="74" y="104" width="40" height="5" rx="2.5" fill={PERI} />
      </g>
      <g className="crp-art-float">
        <circle cx="158" cy="98" r="30" fill={SKY} fillOpacity="0.75" stroke={INK} strokeWidth="2.5" />
        <path d="M148 90c3-5 9-7 14-5" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        <path d="M180 120l22 24" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M149 98h18" stroke={CLAY_STRONG} strokeWidth="3" strokeLinecap="round" />
      </g>
      <circle cx="40" cy="64" r="5" fill={SAGE} stroke={SAGE_STRONG} strokeWidth="2" />
      <path d="M200 52l2.4 6.4 6.6 2.6-6.6 2.6L200 70l-2.4-6.4-6.6-2.6 6.6-2.6z" fill={CREAM} stroke="#d9c06a" strokeWidth="1.5" strokeLinejoin="round" className="crp-art-twinkle" />
    </Frame>
  );
}

/** A signpost pointing nowhere: 404. */
export function NotFoundArt(props: ArtProps) {
  return (
    <Frame {...props}>
      <ellipse cx="120" cy="160" rx="70" ry="8" fill={PERI} />
      <rect x="114" y="38" width="12" height="122" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2" />
      <g className="crp-art-sway" style={{ transformOrigin: "120px 60px" }}>
        <path d="M56 52h104l14 14-14 14H56z" fill={SAGE} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <rect x="68" y="62" width="50" height="6" rx="3" fill={INK} opacity="0.8" />
        <rect x="68" y="72" width="32" height="4" rx="2" fill={SAGE_STRONG} />
      </g>
      <g className="crp-art-sway-alt" style={{ transformOrigin: "120px 100px" }}>
        <path d="M184 92H80L66 106l14 14h104z" fill={CLAY} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <rect x="124" y="102" width="46" height="6" rx="3" fill={INK} opacity="0.8" />
        <rect x="140" y="112" width="30" height="4" rx="2" fill={CLAY_STRONG} />
      </g>
      <text x="120" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="22" fill={INK}>
        404
      </text>
      <circle cx="44" cy="124" r="5" fill={CREAM} stroke="#ecdca8" strokeWidth="2" />
      <circle cx="204" cy="60" r="4" fill={SKY} stroke="#c4dce9" strokeWidth="2" />
    </Frame>
  );
}

/** A scan beam over a resume: used for "no scan yet". */
export function ScanArt(props: ArtProps) {
  return (
    <Frame {...props}>
      <ellipse cx="120" cy="158" rx="76" ry="8" fill={PERI} />
      <rect x="66" y="22" width="108" height="128" rx="12" fill="#ffffff" stroke={INK} strokeWidth="2" />
      <rect x="82" y="40" width="50" height="7" rx="3.5" fill={INK} opacity="0.85" />
      <rect x="82" y="56" width="76" height="5" rx="2.5" fill={PERI} />
      <rect x="82" y="68" width="66" height="5" rx="2.5" fill={SAGE_STRONG} />
      <rect x="82" y="80" width="72" height="5" rx="2.5" fill={PERI} />
      <rect x="82" y="92" width="58" height="5" rx="2.5" fill={CLAY_STRONG} />
      <rect x="82" y="104" width="70" height="5" rx="2.5" fill={PERI} />
      <rect x="82" y="116" width="46" height="5" rx="2.5" fill={PERI} />
      <g className="crp-art-scan">
        <rect x="60" y="62" width="120" height="5" rx="2.5" fill="#3e3bb8" opacity="0.85" />
        <rect x="60" y="58" width="120" height="13" rx="6" fill="#3e3bb8" opacity="0.12" />
      </g>
    </Frame>
  );
}
