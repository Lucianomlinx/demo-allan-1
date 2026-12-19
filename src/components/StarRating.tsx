import { cn } from "@/utils/cn";
import { StarIcon } from "./Icons";

export function StarRating({
  rating,
  size = "sm",
  className,
}: {
  rating: number;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const rounded = Math.round(rating);
  const iconSize = size === "xs" ? "h-4 w-4" : size === "md" ? "h-5 w-5" : "h-4 w-4";

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`Nota ${rating.toFixed(1).replace(".", ",")} de 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          filled={star <= rounded}
          className={cn(iconSize, star <= rounded ? "text-accent" : "text-border")}
        />
      ))}
    </span>
  );
}
