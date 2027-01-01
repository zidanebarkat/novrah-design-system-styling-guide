"use client";

/**
 * Aceternity UI Floating Dock (ui.aceternity.com/components/floating-dock),
 * themed with NOVRAH tokens: surfaces follow Deep Black / Deep White and the
 * current page is marked in royal violet.
 */

import Link from "next/link";
import { IconLayoutNavbarCollapse, IconX } from "@tabler/icons-react";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type FloatingDockItem = {
  title: string;
  icon: React.ReactNode;
  href: string;
  active?: boolean;
};

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName,
}: {
  items: FloatingDockItem[];
  desktopClassName?: string;
  mobileClassName?: string;
}) => {
  return (
    <>
      <FloatingDockDesktop items={items} className={desktopClassName} />
      <FloatingDockMobile items={items} className={mobileClassName} />
    </>
  );
};

const FloatingDockMobile = ({
  items,
  className,
}: {
  items: FloatingDockItem[];
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Quick navigation" className={cn("relative block md:hidden", className)}>
      <AnimatePresence>
        {open && (
          <motion.ul
            layoutId="novrah-dock"
            className="absolute inset-x-0 bottom-full mb-3 flex flex-col items-center gap-2"
          >
            {items.map((item, idx) => (
              <motion.li
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, transition: { delay: idx * 0.04 } }}
                transition={{ delay: (items.length - 1 - idx) * 0.04 }}
              >
                <Link
                  href={item.href}
                  aria-label={item.title}
                  aria-current={item.active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full border shadow-[0_12px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl",
                    item.active
                      ? "border-transparent bg-royal-violet text-white-pure"
                      : "border-outline bg-surface-overlay/90 text-on-surface-secondary",
                  )}
                >
                  <span className="size-[18px]">{item.icon}</span>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <button
        type="button"
        aria-label={open ? "Close quick navigation" : "Open quick navigation"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="premium-ring flex size-12 items-center justify-center rounded-full border border-outline bg-surface-overlay/90 text-on-surface shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl focus-visible:outline-none"
      >
        {open ? (
          <IconX className="size-5" aria-hidden="true" />
        ) : (
          <IconLayoutNavbarCollapse className="size-5" aria-hidden="true" />
        )}
      </button>
    </nav>
  );
};

const FloatingDockDesktop = ({
  items,
  className,
}: {
  items: FloatingDockItem[];
  className?: string;
}) => {
  const mouseX = useMotionValue(Infinity);
  return (
    <nav aria-label="Quick navigation" className={cn("hidden md:block", className)}>
      <motion.ul
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="mx-auto flex h-16 items-end gap-3 rounded-2xl border border-outline bg-surface-overlay/85 px-3.5 pb-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.55)] backdrop-blur-xl"
      >
        {items.map((item) => (
          <IconContainer mouseX={mouseX} key={item.title} {...item} />
        ))}
      </motion.ul>
    </nav>
  );
};

function IconContainer({
  mouseX,
  title,
  icon,
  href,
  active,
}: {
  mouseX: MotionValue<number>;
  title: string;
  icon: React.ReactNode;
  href: string;
  active?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const spring = { mass: 0.1, stiffness: 150, damping: 12 };
  const width = useSpring(useTransform(distance, [-150, 0, 150], [40, 64, 40]), spring);
  const height = useSpring(useTransform(distance, [-150, 0, 150], [40, 64, 40]), spring);
  const widthIcon = useSpring(useTransform(distance, [-150, 0, 150], [20, 30, 20]), spring);
  const heightIcon = useSpring(useTransform(distance, [-150, 0, 150], [20, 30, 20]), spring);

  const [hovered, setHovered] = useState(false);

  return (
    <li className="flex items-end">
      <Link
        href={href}
        aria-label={title}
        aria-current={active ? "page" : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="premium-ring rounded-full focus-visible:outline-none"
      >
        <motion.span
          ref={ref}
          style={{ width, height }}
          className={cn(
            "relative flex aspect-square items-center justify-center rounded-full transition-colors",
            active
              ? "bg-royal-violet text-white-pure shadow-[0_10px_24px_-10px_var(--royal-violet)]"
              : "bg-surface-tertiary text-on-surface-secondary hover:bg-surface-hover hover:text-on-surface",
          )}
        >
          <AnimatePresence>
            {hovered && (
              <motion.span
                initial={{ opacity: 0, y: 10, x: "-50%" }}
                animate={{ opacity: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, y: 2, x: "-50%" }}
                className="pointer-events-none absolute -top-9 left-1/2 w-fit rounded-md border border-outline bg-surface-overlay px-2 py-0.5 text-label-sm whitespace-pre text-on-surface shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5)]"
              >
                {title}
              </motion.span>
            )}
          </AnimatePresence>
          <motion.span
            style={{ width: widthIcon, height: heightIcon }}
            className="flex items-center justify-center"
          >
            {icon}
          </motion.span>
        </motion.span>
      </Link>
    </li>
  );
}
