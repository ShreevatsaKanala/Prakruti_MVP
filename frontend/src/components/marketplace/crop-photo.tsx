"use client";

import { useState } from "react";

import { cropPhoto } from "@/lib/marketplace/crop-photos";
import { cn } from "@/utils/cn";

export function CropPhoto({
  crop,
  alt,
  className,
}: {
  crop: string;
  alt?: string;
  className?: string;
}) {
  const [src, setSrc] = useState(cropPhoto(crop));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt ?? crop}
      className={cn("h-full w-full object-cover", className)}
      loading="lazy"
      // Local static listing photos.
      onError={() => {
        if (src !== cropPhoto("ragi")) setSrc(cropPhoto("ragi"));
      }}
    />
  );
}
