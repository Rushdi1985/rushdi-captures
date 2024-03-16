import Image from "next/image";

const OptimizeImage = ({
  src,
  alt,
  aspectRatio = "1/1",
  priority,
  fill = true,
  sizes = "(max-width: 640px) 100vw, 640px",
  imgStyles,
  styles,
  imgClass,
  maxWidth,
  relativeClass,
  ...rest
}) => {
  return (
    <div
      style={{
        position: "relative",
        aspectRatio: aspectRatio,
        maxWidth: maxWidth || "700px",
        width: "100%",
        ...styles,
      }}
      className={relativeClass}
    >
      <Image
        {...rest}
        src={src}
        blurDataURL={src ? src : "/assets/blur.avif"}
        placeholder={src ? "blur" : "empty"}
        alt={alt || ""}
        priority={!!priority}
        fill={fill}
        sizes={sizes}
        className={imgClass}
        style={{ objectFit: "cover", ...imgStyles }}
      />
    </div>
  );
};

export default OptimizeImage;
