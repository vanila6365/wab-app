import React from "react";
import { renderIconGlyph } from "../utils/renderIcon";

interface BubbleItem {
  category: string;
  amount: number;
  icon: string;
  colorBg: string;
  colorText: string;
  borderColor: string;
  size: number; // in pixels
}

interface BubbleChartProps {
  categoryTotals: Record<string, number>;
  getCategoryIcon: (kind: string, catName: string) => string;
  onSelectCategory?: (category: string) => void;
  selectedCategory?: string | null;
}

const PASTEL_PALETTES = [
  { bg: "#F3E8FF", text: "#6B21A8", border: "#D8B4FE" }, // Lavender
  { bg: "#E0F2FE", text: "#0369A1", border: "#7DD3FC" }, // Sky Blue
  { bg: "#FEF3C7", text: "#B45309", border: "#FDE68A" }, // Warm Yellow
  { bg: "#FFE4E6", text: "#BE123C", border: "#FECDD3" }, // Soft Pink
  { bg: "#DCFCE7", text: "#15803D", border: "#86EFAC" }, // Mint Green
  { bg: "#FFEDD5", text: "#C2410C", border: "#FED7AA" }, // Peach
  { bg: "#CCFBF1", text: "#0F766E", border: "#5EEAD4" }, // Aqua
  { bg: "#FCE7F3", text: "#9D174D", border: "#F472B6" }, // Rose
];

export default function BubbleChart({
  categoryTotals,
  getCategoryIcon,
  onSelectCategory,
  selectedCategory
}: BubbleChartProps) {
  const entries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center text-center p-6 text-[var(--muted)]">
        <div className="text-4xl mb-2">🌸</div>
        <p className="text-sm font-medium">ยังไม่มีรายการค่าใช้จ่ายในเดือนนี้</p>
        <p className="text-xs text-[var(--muted)] mt-1">กดปุ่ม + ด้านล่างเพื่อเริ่มบันทึกรายการแรกกันเลยนะคะ</p>
      </div>
    );
  }

  const maxAmount = Math.max(...entries.map(e => e[1]), 1);

  // Map to bubble items with dynamic sizing
  const bubbles: BubbleItem[] = entries.map(([category, amount], idx) => {
    const palette = PASTEL_PALETTES[idx % PASTEL_PALETTES.length];
    // Scale size between 52px and 126px
    const ratio = Math.max(0.25, Math.min(1, amount / maxAmount));
    const size = Math.round(56 + ratio * 70);

    return {
      category,
      amount,
      icon: getCategoryIcon("expense", category),
      colorBg: palette.bg,
      colorText: palette.text,
      borderColor: palette.border,
      size
    };
  });

  // Top bubble is center-focused, other bubbles arrange in a charming cluster
  const primaryBubble = bubbles[0];
  const otherBubbles = bubbles.slice(1, 10); // show top 10

  return (
    <div className="relative w-full py-4 px-2 flex flex-wrap items-center justify-center gap-2.5 min-h-[290px] select-none">
      {/* Primary Center Highlight Bubble */}
      {primaryBubble && (
        <button
          key={primaryBubble.category}
          onClick={() => onSelectCategory?.(primaryBubble.category)}
          style={{
            width: `${Math.max(118, primaryBubble.size)}px`,
            height: `${Math.max(118, primaryBubble.size)}px`,
            backgroundColor: primaryBubble.colorBg,
            borderColor: primaryBubble.borderColor
          }}
          className={`rounded-full border-2 p-2 flex flex-col items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer ${
            selectedCategory === primaryBubble.category ? "ring-4 ring-[var(--pastel-yellow)] shadow-lg" : ""
          }`}
        >
          <div className="mb-0.5 filter drop-shadow-sm flex items-center justify-center">
            {renderIconGlyph(primaryBubble.icon, 28)}
          </div>
          <span
            style={{ color: primaryBubble.colorText }}
            className="text-xs font-bold truncate max-w-[85px] text-center"
          >
            {primaryBubble.category}
          </span>
          <span
            style={{ color: primaryBubble.colorText }}
            className="text-[11px] font-extrabold mt-0.5"
          >
            {primaryBubble.amount.toLocaleString()}
          </span>
        </button>
      )}

      {/* Surrounding Cluster Bubbles */}
      {otherBubbles.map(b => (
        <button
          key={b.category}
          onClick={() => onSelectCategory?.(b.category)}
          style={{
            width: `${b.size}px`,
            height: `${b.size}px`,
            backgroundColor: b.colorBg,
            borderColor: b.borderColor
          }}
          className={`rounded-full border-2 p-1.5 flex flex-col items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer ${
            selectedCategory === b.category ? "ring-3 ring-[var(--pastel-yellow)]" : ""
          }`}
        >
          <div className="leading-none mb-0.5 flex items-center justify-center">
            {renderIconGlyph(b.icon, 18)}
          </div>
          {b.size >= 65 && (
            <span
              style={{ color: b.colorText }}
              className="text-[9.5px] font-bold truncate max-w-[65px] text-center leading-tight"
            >
              {b.category}
            </span>
          )}
          <span
            style={{ color: b.colorText }}
            className="text-[10px] font-bold leading-tight"
          >
            {b.amount >= 1000 ? `${(b.amount / 1000).toFixed(b.amount % 1000 === 0 ? 0 : 1)}k` : b.amount}
          </span>
        </button>
      ))}
    </div>
  );
}
