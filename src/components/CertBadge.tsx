/**
 * Small inline badge shown beside a certification name on resume templates.
 * Renders nothing when the certification has no badge, so layouts are unchanged by default.
 */
export function CertBadge({ src, size = 18 }: { src?: string; size?: number }) {
  if (!src || !src.startsWith("data:image/")) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- small inline data-URL image, optimization not applicable
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{
        display: "inline-block",
        width: size,
        height: size,
        objectFit: "contain",
        verticalAlign: "middle",
        marginRight: 6,
        marginBottom: 2,
      }}
    />
  );
}
