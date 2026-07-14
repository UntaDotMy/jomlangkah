import { cn } from "@/lib/utils";

type IconProps = {
  name: string;
  className?: string;
  filled?: boolean;
};

/** Material Symbols Outlined — matches stitch HTML icon set. */
export function Icon({ name, className, filled = false }: IconProps) {
  return (
    <span
      className={cn(
        "material-symbols-outlined",
        filled && "filled",
        className,
      )}
      aria-hidden
    >
      {name}
    </span>
  );
}
