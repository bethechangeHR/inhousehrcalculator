import Image from "next/image";

export function Logo({
  variant = "color",
  height = 40,
}: {
  variant?: "color" | "white";
  height?: number;
}) {
  const src =
    variant === "white" ? "/btc-logo-white.png" : "/btc-logo-color.png";
  const width =
    variant === "white"
      ? Math.round((450 / 188) * height)
      : Math.round((2188 / 935) * height);
  return (
    <Image
      src={src}
      alt="Be the Change HR"
      height={height}
      width={width}
      priority
    />
  );
}
