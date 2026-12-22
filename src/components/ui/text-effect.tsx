"use client";

import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition, type Variants } from "motion/react";
import React from "react";
import estilos from "./text-effect.module.css";

/* TextEffect (motion-primitives), integrado ao projeto. O que mudou:
   - `motion/react` no lugar de `framer-motion` (regra do projeto)
   - os presets usam a string `transform` inteira, não os atalhos x/y/scale
   - `cn` local: o projeto não tem o helper do shadcn em lib/utils
   - classes em text-effect.module.css: o projeto não gera utilitários Tailwind
   - per="char" agrupa as letras por palavra (inline-block sem quebra), para a
     palavra não partir no meio da linha ("COMUNICA / ÇÃO")
   - `realce` + `realceClassName`: palavras com classe própria (o destaque
     laranja da hero), já que children é texto puro
   - prefers-reduced-motion: o texto aparece inteiro, sem animação */

const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

type PresetType = "blur" | "shake" | "scale" | "fade" | "slide";

type TextEffectProps = {
  children: string;
  per?: "word" | "char" | "line";
  as?: keyof React.JSX.IntrinsicElements;
  variants?: {
    container?: Variants;
    item?: Variants;
  };
  className?: string;
  preset?: PresetType;
  delay?: number;
  trigger?: boolean;
  onAnimationComplete?: () => void;
  segmentWrapperClassName?: string;
  /** Palavras que recebem `realceClassName` (comparação sem caixa). */
  realce?: string[];
  realceClassName?: string;
};

const defaultStaggerTimes: Record<"char" | "word" | "line", number> = {
  char: 0.03,
  word: 0.05,
  line: 0.1,
};

const defaultContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
  exit: {
    transition: { staggerChildren: 0.05, staggerDirection: -1 },
  },
};

const defaultItemVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const presetVariants: Record<PresetType, { container: Variants; item: Variants }> = {
  blur: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, filter: "blur(12px)" },
      visible: { opacity: 1, filter: "blur(0px)" },
      exit: { opacity: 0, filter: "blur(12px)" },
    },
  },
  shake: {
    container: defaultContainerVariants,
    item: {
      hidden: { transform: "translateX(0px)" },
      visible: {
        transform: ["translateX(-5px)", "translateX(5px)", "translateX(-5px)", "translateX(5px)", "translateX(0px)"],
        transition: { duration: 0.5 },
      },
      exit: { transform: "translateX(0px)" },
    },
  },
  scale: {
    container: defaultContainerVariants,
    item: {
      // scale(0) do original virou 0.9: entrada a partir do nada lê como pop.
      hidden: { opacity: 0, transform: "scale(0.9)" },
      visible: { opacity: 1, transform: "scale(1)" },
      exit: { opacity: 0, transform: "scale(0.9)" },
    },
  },
  fade: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 },
      exit: { opacity: 0 },
    },
  },
  slide: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, transform: "translateY(20px)" },
      visible: { opacity: 1, transform: "translateY(0px)" },
      exit: { opacity: 0, transform: "translateY(20px)" },
    },
  },
};

const AnimationComponent: React.FC<{
  segment: string;
  variants: Variants;
  per: "line" | "word" | "char";
  segmentWrapperClassName?: string;
  className?: string;
}> = React.memo(({ segment, variants, per, segmentWrapperClassName, className }) => {
  const content =
    per === "line" ? (
      <motion.span variants={variants} className={cn(estilos.bloco, className)}>
        {segment}
      </motion.span>
    ) : per === "word" ? (
      <motion.span aria-hidden="true" variants={variants} className={cn(estilos.peca, className)}>
        {segment}
      </motion.span>
    ) : (
      <span className={cn(estilos.peca, className)}>
        {segment.split("").map((char, charIndex) => (
          <motion.span key={`char-${charIndex}`} aria-hidden="true" variants={variants} className={estilos.peca}>
            {char}
          </motion.span>
        ))}
      </span>
    );

  if (!segmentWrapperClassName) return content;

  const defaultWrapperClassName = per === "line" ? estilos.bloco : estilos.peca;
  return <span className={cn(defaultWrapperClassName, segmentWrapperClassName)}>{content}</span>;
});

AnimationComponent.displayName = "AnimationComponent";

export function TextEffect({
  children,
  per = "word",
  as = "p",
  variants,
  className,
  preset,
  delay = 0,
  trigger = true,
  onAnimationComplete,
  segmentWrapperClassName,
  realce,
  realceClassName,
}: TextEffectProps) {
  const quieto = useReducedMotion();

  // per="char" também divide por palavra: cada palavra vira um bloco que não
  // quebra, e as letras dela animam uma a uma (o stagger atravessa todas).
  const segments = per === "line" ? children.split("\n") : children.split(/(\s+)/);

  const realcadas = new Set((realce ?? []).map((p) => p.toLocaleLowerCase("pt-BR")));
  const classeDe = (segment: string) =>
    realceClassName && realcadas.has(segment.toLocaleLowerCase("pt-BR")) ? realceClassName : undefined;

  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;
  const selectedVariants = preset ? presetVariants[preset] : { container: defaultContainerVariants, item: defaultItemVariants };
  const containerVariants = variants?.container || selectedVariants.container;
  const itemVariants = variants?.item || selectedVariants.item;
  const ariaLabel = per === "line" ? undefined : children;
  const stagger = defaultStaggerTimes[per];

  // Movimento reduzido: o texto inteiro, parado, com os mesmos realces.
  if (quieto) {
    const Tag = as as React.ElementType;
    return trigger ? (
      <Tag className={cn(estilos.raiz, className)}>
        {segments.map((segment, i) => (
          <span key={i} className={classeDe(segment)}>
            {segment}
          </span>
        ))}
      </Tag>
    ) : null;
  }

  const delayedContainerVariants: Variants = {
    hidden: containerVariants.hidden,
    visible: {
      ...containerVariants.visible,
      transition: {
        ...(containerVariants.visible as TargetAndTransition)?.transition,
        staggerChildren: (containerVariants.visible as TargetAndTransition)?.transition?.staggerChildren || stagger,
        delayChildren: delay,
      },
    },
    exit: containerVariants.exit,
  };

  return (
    <AnimatePresence mode="popLayout">
      {trigger && (
        <MotionTag
          initial="hidden"
          animate="visible"
          exit="exit"
          aria-label={ariaLabel}
          variants={delayedContainerVariants}
          className={cn(estilos.raiz, className)}
          onAnimationComplete={onAnimationComplete}
        >
          {segments.map((segment, index) => (
            <AnimationComponent
              key={`${per}-${index}-${segment}`}
              segment={segment}
              variants={itemVariants}
              per={per}
              segmentWrapperClassName={segmentWrapperClassName}
              className={classeDe(segment)}
            />
          ))}
        </MotionTag>
      )}
    </AnimatePresence>
  );
}
