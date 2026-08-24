"use client";

// components/products/product-image.tsx
//
// Imagen de producto con "efecto premium":
//  - fade-in + desplazamiento vertical al montar
//  - ligera rotación 3D siguiendo el cursor (solo desktop, con puntero fino)
//  - zoom sutil en hover
//  - sombra dinámica que reacciona a la inclinación
//  - brillo (shine) que recorre la imagen una única vez tras cargar
//  - en móvil: sustituye el seguimiento de cursor por una flotación suave
//  - respeta prefers-reduced-motion en todos los casos
//  - usa layoutId para permitir una transición fluida hacia la vista de detalle

import * as React from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src: string;
  alt: string;
  productId: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}

const FALLBACK_IMAGE = "/images/placeholder-product.svg";

export function ProductImage({ src, alt, productId, priority, className, sizes = "(min-width: 768px) 33vw, 100vw" }: ProductImageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hasError, setHasError] = React.useState(false);
  const [hasLoaded, setHasLoaded] = React.useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = React.useState(true);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setIsCoarsePointer(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Motion values para el tilt 3D basado en la posición del cursor.
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springRotateX = useSpring(rotateX, { stiffness: 150, damping: 15 });
  const springRotateY = useSpring(rotateY, { stiffness: 150, damping: 15 });

  // Parallax sutil de la propia imagen dentro del contenedor.
  const translateX = useTransform(springRotateY, [-8, 8], [-6, 6]);
  const translateY = useTransform(springRotateX, [-8, 8], [6, -6]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion || isCoarsePointer || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * 16);
    rotateX.set(-py * 16);
  }

  function handlePointerLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  const imageSrc = hasError || !src ? FALLBACK_IMAGE : src;

  return (
    <motion.div
      ref={ref}
      layoutId={`product-image-${productId}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={{
        perspective: 800,
        rotateX: prefersReducedMotion || isCoarsePointer ? 0 : springRotateX,
        rotateY: prefersReducedMotion || isCoarsePointer ? 0 : springRotateY,
      }}
      className={cn(
        "group relative aspect-square w-full overflow-hidden rounded-2xl bg-muted shadow-soft transition-shadow",
        "hover:shadow-soft-lg",
        className
      )}
    >
      <motion.div
        style={{
          x: prefersReducedMotion || isCoarsePointer ? 0 : translateX,
          y: prefersReducedMotion || isCoarsePointer ? 0 : translateY,
        }}
        animate={
          !prefersReducedMotion && isCoarsePointer
            ? { y: [0, -5, 0] } // flotación suave en móvil, sustituye el seguimiento de cursor
            : undefined
        }
        transition={
          !prefersReducedMotion && isCoarsePointer
            ? { duration: 4, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
        className="relative h-full w-full"
      >
        {!hasLoaded && <div className="skeleton absolute inset-0" aria-hidden="true" />}
        <Image
          src={imageSrc}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-500 ease-out",
            "group-hover:scale-[1.04]", // zoom sutil
            hasLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoad={() => setHasLoaded(true)}
          onError={() => {
            setHasError(true);
            setHasLoaded(true);
          }}
        />

        {/* Brillo que recorre la imagen una sola vez al cargar */}
        {hasLoaded && !prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ x: "-120%" }}
            animate={{ x: "120%" }}
            transition={{ duration: 1.1, ease: "easeInOut", delay: 0.15 }}
            className="pointer-events-none absolute inset-0 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/10"
          />
        )}
      </motion.div>
    </motion.div>
  );
}
