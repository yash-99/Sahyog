import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "accent" | "outline" | "ghost";

const styles: Record<Variant, string> = {
  primary: "bg-primary-700 text-white hover:bg-primary-800",
  accent: "bg-accent-400 text-ink hover:bg-accent-300",
  outline: "border-2 border-primary-700 text-primary-800 hover:bg-primary-50",
  ghost: "text-primary-800 hover:bg-primary-50",
};

export const buttonClasses = (variant: Variant = "primary", extra = "") =>
  `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${styles[variant]} ${extra}`;

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClasses(variant, className)}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, className)}>
      {children}
    </Link>
  );
}
