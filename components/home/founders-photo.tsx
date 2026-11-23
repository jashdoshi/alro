import Image from "next/image";
import { site } from "@/content/site";

/** Wider, environmental crop: full portrait, faces toward the right of each frame. */
const focus: Record<string, string> = { "Sumedh Kudav": "70% 30%", "Jash Doshi": "50% 45%" };

/** The two founders as one frame, toned to the palette. The caller sets the layout. */
export function FounderPair({ sizes, className }: { sizes: string; className: string }) {
  return (
    <div className={`grid bg-ground ${className}`}>
      {site.founders.map((f) => (
        <div key={f.name} className="relative overflow-hidden">
          <Image src={f.image.src} alt={f.image.alt} fill sizes={sizes} className="founder-img object-cover" style={{ objectPosition: focus[f.name] }} />
        </div>
      ))}
    </div>
  );
}
