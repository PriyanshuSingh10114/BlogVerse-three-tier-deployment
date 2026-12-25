import React, { useState } from "react";

const FALLBACK_IMAGE = "/Images/blog-1.webp";

export default function SmartImage({
  src,
  alt = "",
  className = "",
  priority = false,
  width,
  height,
}) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_IMAGE);

  return (
    <img
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
      }}
      className={className}
    />
  );
}
