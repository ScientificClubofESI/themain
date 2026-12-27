"use client";

import Link from "next/link";
import { useBurnTransition } from "./BurnTransition";

// Clean navigation link triggering the slingshot fireball launch on "/" -> "/register",
// or direct single-phase radial campfire screen burn otherwise.
// Forwards all extra props (including style, aria-*, data-*) to Next.js <Link>.
export default function BurnRegisterLink({
  href = "/register",
  className = "",
  onClick,
  children,
  ...props
}) {
  const burn = useBurnTransition();

  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!burn?.triggerRegisterLaunch && !burn?.triggerBurn) return;

    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    if (burn.triggerRegisterLaunch) {
      burn.triggerRegisterLaunch(href, x, y);
    } else {
      burn.triggerBurn(href, x, y);
    }
  };

  return (
    <Link href={href} onClick={handleClick} className={className} {...props}>
      {children}
    </Link>
  );
}
