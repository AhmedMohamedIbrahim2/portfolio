type Props = {
  src?: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  /** above-the-fold images load immediately and get high fetch priority */
  eager?: boolean;
};

/**
 * Screenshot image that offers the WebP version first and keeps the original
 * PNG/JPG as the fallback. Same pixels and same layout, roughly a quarter of
 * the bytes.
 */
export function ShotPicture({src, alt, className, width, height, eager = false}: Props) {
  const webp = src ? src.replace(/\.(png|jpe?g)$/i, '.webp') : undefined;
  return (
    <picture className="contents">
      {webp && webp !== src ? <source srcSet={webp} type="image/webp" /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
      />
    </picture>
  );
}
