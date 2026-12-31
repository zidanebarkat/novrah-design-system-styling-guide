"use client";

import Link from "next/link";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { DotsThreeOutline } from "@phosphor-icons/react";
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
    <div className={cn("relative block md:hidden", className)}>
      <AnimatePresence>
        {open && (
          <motion.ul
            layoutId="novrah-dock"
            className="absolute inset-x-0 bottom-full mb-3 flex flex-col items-end gap-2"
          >
            {items.map((item, idx) => (
              <motion.li
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, transition: { delay: idx * 0.05 } }}
                transition={{ delay: (items.length - 1 - idx) * 0.05 }}
              >
                <Link
                  href={item.href}
                  aria-label={item.title}
                  aria-current={item.active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
 "flex size-11 items-center justify-center rounded-full border shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)]",
                    item.active
                      ? "btn-active border-transparent text-white-pure"
                      : "border-outline bg-surface-overlay/90 text-on-surface",
                  )}
                >
                  <span className="[&>svg]:size-[18px]">{item.icon}</span>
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
        className="surface-panel flex size-12 items-center justify-center rounded-full text-on-surface shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7)]"
      >
        <DotsThreeOutline size={20} weight="fill" aria-hidden="true" />
      </button>
    </div>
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
    <motion.ul
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
 "mx-auto hidden h-14 items-center gap-0.5 rounded-full border border-outline bg-surface-overlay/90 px-2 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.6)] backdrop-blur-xl md:flex",
        className,
      )}
    >
      {items.map((item) => (
        <IconContainer mouseX={mouseX} key={item.title} {...item} />
      ))}
    </motion.ul>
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
  const ref = useRef<HTMLLIElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-150, 0, 150], [34, 54, 34]);
  const heightTransform = useTransform(distance, [-150, 0, 150], [34, 54, 34]);
  const widthTransformIcon = useTransform(distance, [-150, 0, 150], [17, 24, 17]);
  const heightTransformIcon = useTransform(distance, [-150, 0, 150], [17, 24, 17]);

  const width = useSpring(widthTransform, { mass: 0.1, stiffness: 150, damping: 12 });
  const height = useSpring(heightTransform, { mass: 0.1, stiffness: 150, damping: 12 });
  const widthIcon = useSpring(widthTransformIcon, { mass: 0.1, stiffness: 150, damping: 12 });
  const heightIcon = useSpring(heightTransformIcon, { mass: 0.1, stiffness: 150, damping: 12 });

  const [hovered, setHovered] = useState(false);

  return (
    <motion.li ref={ref}>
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
          style={{ width, height }}
          className={cn(
 "relative flex aspect-square items-center justify-center rounded-full transition-colors",
            active
              ? "btn-active text-white-pure"
              : "bg-surface-tertiary/60 text-on-surface-secondary hover:bg-surface-hover hover:text-on-surface",
          )}
        >
          <AnimatePresence>
            {hovered && (
              <motion.span
                initial={{ opacity: 0, y: 8, x: "-50%" }}
                animate={{ opacity: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, y: 2, x: "-50%" }}
                className="pointer-events-none absolute -top-10 left-1/2 w-fit rounded-full border border-outline bg-surface-overlay px-2.5 py-1 font-label text-[11px] whitespace-nowrap text-on-surface shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)]"
              >
                {title}
              </motion.span>
            )}
          </AnimatePresence>
          <motion.span style={{ width: widthIcon, height: heightIcon }} className="flex items-center justify-center">
            {icon}
          </motion.span>
        </motion.span>
      </Link>
    </motion.li>
  );
}
