"use client";
import { useState } from "react";

export default function ProductGallery({
  images,
  emoji,
  discount,
  title,
}: {
  images: string[];
  emoji: string;
  discount: number;
  title: string;
}) {
  const [active, setActive] = useState(0);
  const hasImages = images && images.length > 0;

  return (
    <div>
      <div className="aspect-square glass rounded-3xl grid place-items-center relative overflow-hidden mb-3">
        {discount > 0 && (
          <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-md bg-gold-brand text-white text-sm font-bold">-{discount}%</span>
        )}
        {hasImages ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[active]} alt={title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-[140px]">{emoji}</span>
        )}
      </div>
      {hasImages && images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((url, i) => (
            <button
              key={url}
              onClick={() => setActive(i)}
              className={`aspect-square rounded-lg overflow-hidden transition ${active === i ? "ring-2 ring-emerald-brand" : "opacity-70 hover:opacity-100"}`}
              style={{ background: "var(--bg-elev)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
