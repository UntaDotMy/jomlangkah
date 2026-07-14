import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  /** Visual size of the wordmark */
  size?: "sm" | "md" | "lg";
  /** When true, wraps logo in a home link */
  href?: string | null;
  className?: string;
  priority?: boolean;
};

const sizeMap = {
  sm: { width: 140, height: 36, className: "h-8 w-auto" },
  md: { width: 180, height: 46, className: "h-9 w-auto sm:h-10" },
  lg: { width: 240, height: 62, className: "h-12 w-auto" },
} as const;

/**
 * JomLangkah brand wordmark from /public/logo.png.
 * Logo has its own colors (blue/orange) on transparent/black art — use on light surfaces.
 */
export function BrandLogo({
  size = "md",
  href = "/",
  className,
  priority = false,
}: BrandLogoProps) {
  const dims = sizeMap[size];
  const image = (
    <Image
      src="/logo.png"
      alt="JomLangkah"
      width={dims.width}
      height={dims.height}
      className={cn(dims.className, "object-contain object-left", className)}
      priority={priority}
    />
  );

  if (href === null) {
    return image;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-md"
      aria-label="JomLangkah home"
    >
      {image}
    </Link>
  );
}
