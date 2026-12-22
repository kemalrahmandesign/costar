import Image from "next/image";
import harlan from "@/assets/harlan.jpg";
import larkmoor from "@/assets/larkmoor.jpg";
import tamsin from "@/assets/tamsin.jpg";
import wendell from "@/assets/wendell.jpg";

// Royalty-free stand-ins from Unsplash. The listings they illustrate are invented.
const PHOTOS = {
  larkmoor: { src: larkmoor, alt: "White two story house with a covered front porch" },
  tamsin: { src: tamsin, alt: "Brick and stone house with an attached two car garage" },
  wendell: { src: wendell, alt: "Brick house with a bay window and a wide front lawn" },
  harlan: { src: harlan, alt: "Condo building with balconies" },
};
export type PhotoId = keyof typeof PHOTOS;

export function Photo({ id, className = "" }: { id: PhotoId; className?: string }) {
  const p = PHOTOS[id];
  return <Image src={p.src} alt={p.alt} loading="eager" className={`block w-full object-cover ${className}`} />;
}
