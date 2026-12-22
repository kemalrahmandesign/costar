// Stands in for next/image in the single-file build, where pictures are inlined.
import type { ComponentProps } from "react";

export default function Image({ src, loading: _, ...rest }: Omit<ComponentProps<"img">, "src"> & { src: string }) {
  return <img src={src} {...rest} />;
}
