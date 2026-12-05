import { useState } from "react";

import placeholderImage from
  "../../assets/images/destination-placeholder.svg";

function DestinationImage({
  src,
  alt,
  ...props
}) {
  const [failedSource, setFailedSource] =
    useState(null);

  const imageSource =
    !src || failedSource === src
      ? placeholderImage
      : src;

  return (
    <img
      {...props}
      src={imageSource}
      alt={alt}
      onError={() => {
        if (imageSource !== placeholderImage) {
          setFailedSource(src);
        }
      }}
    />
  );
}

export default DestinationImage;