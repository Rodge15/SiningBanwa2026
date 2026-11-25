// The Sining Banwa logo. Put the image file at public/main-logo.jpg so it is
// served at /main-logo.jpg. It is cropped to a circle, which hides the square
// corners of the source image.
export function Logo({ size = 56, className = "" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-line ${className}`}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/main-logo.webp" alt="Sining Banwa" className="h-full w-full object-contain p-1" />
    </span>
  );
}