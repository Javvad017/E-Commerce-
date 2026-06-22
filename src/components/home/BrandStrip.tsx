"use client";

// ============================================================
// BrandStrip — Minimal scrolling ticker
// ============================================================

export default function BrandStrip() {
  const BRANDS = [
    "PUMA", "Nike", "H&M", "Zara", "Levi's",
    "Tommy Hilfiger", "Calvin Klein", "Mango",
    "Forever 21", "Wrangler", "Lee", "Arrow",
    "Fabindia", "W for Woman", "Peter England",
  ];

  return (
    <div className="border-y border-[#F0EFED] py-4 overflow-hidden bg-[#FAFAF8]">
      <div className="flex">
        <div className="flex gap-12 animate-marquee whitespace-nowrap">
          {[...BRANDS, ...BRANDS].map((brand, i) => (
            <span
              key={`${brand}-${i}`}
              className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C9C8C5] hover:text-[#524F48] transition-colors cursor-pointer"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
