import React from "react";

interface RenderIconOptions {
  size?: string | number;
  className?: string;
  fallback?: string;
}

export function isImageIcon(icon: string | undefined | null): boolean {
  if (!icon || typeof icon !== "string") return false;
  const trimmed = icon.trim();
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:")
  ) {
    return true;
  }
  // If string is long (over 40 chars) and looks like raw base64 (e.g., starts with iVBORw0K...)
  if (trimmed.length > 40 && !trimmed.includes(" ")) {
    return true;
  }
  return false;
}

export function getSafeImageSrc(icon: string): string {
  const trimmed = icon.trim();
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  // Assume PNG base64
  return `data:image/png;base64,${trimmed}`;
}

/**
 * Universal icon renderer that safely displays:
 * - Emoji characters
 * - Data URLs (base64 image uploads/stickers)
 * - External image URLs
 * - Prevents raw base64 string leakage into text nodes!
 */
export function renderIconGlyph(
  icon: string | undefined | null,
  size: string | number = "1.2em",
  className: string = "",
  fallback: string = "🏷️"
): React.ReactElement {
  if (!icon || typeof icon !== "string" || !icon.trim()) {
    return <span className={className}>{fallback}</span>;
  }

  const trimmed = icon.trim();

  if (isImageIcon(trimmed)) {
    const src = getSafeImageSrc(trimmed);
    const sizeStyle = typeof size === "number" ? `${size}px` : size;

    return (
      <img
        src={src}
        alt="icon"
        style={{
          width: sizeStyle,
          height: sizeStyle,
          maxWidth: sizeStyle,
          maxHeight: sizeStyle,
          objectFit: "cover",
          borderRadius: "6px",
          display: "inline-block",
          verticalAlign: "middle"
        }}
        className={`flex-shrink-0 select-none ${className}`}
        referrerPolicy="no-referrer"
        onError={(e) => {
          // If the image fails to load, replace with fallback emoji instead of breaking layout
          const target = e.currentTarget;
          target.style.display = "none";
          if (target.parentElement) {
            target.parentElement.textContent = fallback;
          }
        }}
      />
    );
  }

  // Safety check: if somehow a long non-image string was passed, do NOT render as raw text
  if (trimmed.length > 30) {
    return <span className={className}>{fallback}</span>;
  }

  return (
    <span
      style={size ? { fontSize: typeof size === "number" ? `${size}px` : size } : undefined}
      className={`inline-flex items-center justify-center select-none ${className}`}
    >
      {trimmed}
    </span>
  );
}

export default renderIconGlyph;
