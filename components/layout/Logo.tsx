import Image from "next/image";
import Link from "next/link";

export function Logo({ name, logo }: { name: string; logo: { src: string; alt: string } }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3" aria-label={`${name}, home`}>
      <Image src={logo.src} alt="" width={64} height={54} className="h-10 w-auto shrink-0 sm:h-14" priority />
      <span className="flex flex-col leading-tight">
        <span className="max-w-[8.5rem] text-sm font-bold text-primary-800 sm:max-w-none sm:text-lg xl:text-base 2xl:text-lg">
          {name}
        </span>
        <span className="hidden text-xs text-muted sm:block xl:hidden 2xl:block">
          Empowering communities since 2011
        </span>
      </span>
    </Link>
  );
}
