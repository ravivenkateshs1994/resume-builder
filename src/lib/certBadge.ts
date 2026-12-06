const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const BADGE_PIXELS = 160;

export class BadgeError extends Error {}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new BadgeError("We could not read that image. Try another file."));
    image.src = url;
  });
}

/**
 * Validates an uploaded badge and returns a small PNG data URL.
 * Re-encoding to PNG keeps transparency and guarantees the PDF and DOCX exports can embed it
 * (they do not support WebP or SVG), while the downscale keeps the saved draft small.
 */
export async function processBadgeFile(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new BadgeError("Please upload a PNG, JPG, WebP, or SVG image.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new BadgeError("Please use an image smaller than 2 MB.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const naturalWidth = image.naturalWidth || BADGE_PIXELS;
    const naturalHeight = image.naturalHeight || BADGE_PIXELS;
    const scale = Math.min(BADGE_PIXELS / naturalWidth, BADGE_PIXELS / naturalHeight, 1) || 1;
    const width = Math.max(1, Math.round(naturalWidth * (file.type === "image/svg+xml" ? BADGE_PIXELS / Math.max(naturalWidth, naturalHeight) : scale)));
    const height = Math.max(1, Math.round(naturalHeight * (file.type === "image/svg+xml" ? BADGE_PIXELS / Math.max(naturalWidth, naturalHeight) : scale)));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new BadgeError("We could not read that image. Try another file.");
    context.drawImage(image, 0, 0, width, height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
