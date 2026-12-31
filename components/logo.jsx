import Image from "next/image";
import Link from "next/link";

export function Logo({ href = "/", compact = false }) {
  return (
    <Link className={compact ? "lucentMark compactMark" : "lucentMark"} href={href} aria-label="Lucent Auto Detail home">
      <Image src="/lucent.webp" alt="Lucent Auto Detail" width={734} height={190} unoptimized />
    </Link>
  );
}
