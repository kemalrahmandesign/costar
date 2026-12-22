import Image, { type StaticImageData } from "next/image";

/** A still of the prototype in the same bezel as the live one. */
export function PhoneShot({ src, alt, className = "" }: { src: StaticImageData; alt: string; className?: string }) {
  return (
    <div className={`rounded-[13.6%/6.5%] bg-black shadow-[0_24px_60px_rgb(17_19_21/0.28)] ${className}`} style={{ aspectRatio: "410 / 864", padding: 8 }}>
      <Image src={src} alt={alt} className="block size-full rounded-[12%/5.6%] object-cover object-top" />
    </div>
  );
}
