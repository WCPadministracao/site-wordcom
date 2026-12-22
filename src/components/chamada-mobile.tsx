"use client";

import { useEffect, useRef, useState } from "react";
import type { Variants } from "motion/react";
import { TextEffect } from "@/components/ui/text-effect";

/* A chamada da hero no celular, com o TextEffect (desfoque letra a letra).
   Só aparece em tela estreita; o desktop segue com o h2 de sempre.

   Ela dispara quando o círculo termina de abrir: o IrisScroll marca o seu
   bloco de saída com data-arrived, e aqui um MutationObserver lê esse valor.
   Rolar de volta desfaz o texto (exit do TextEffect). */

/* O preset "blur" do TextEffect, com a curva do momento autoral da landing
   (impeccable) e a saída mais rápida que a entrada. */
const letra: Variants = {
  hidden: { opacity: 0, filter: "blur(12px)" },
  visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, filter: "blur(12px)", transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } },
};

type Props = {
  texto: string;
  realce: string[];
  className?: string;
  realceClassName?: string;
};

export function ChamadaMobile({ texto, realce, className, realceClassName }: Props) {
  const ancora = useRef<HTMLSpanElement>(null);
  const [chegou, setChegou] = useState(false);

  useEffect(() => {
    const bloco = ancora.current?.closest("[data-arrived]");
    if (!bloco) return;
    const ler = () => setChegou(bloco.getAttribute("data-arrived") === "true");
    ler();
    const mo = new MutationObserver(ler);
    mo.observe(bloco, { attributes: true, attributeFilter: ["data-arrived"] });
    return () => mo.disconnect();
  }, []);

  return (
    <>
      <span ref={ancora} hidden />
      <TextEffect
        as="h2"
        per="char"
        variants={{ item: letra }}
        trigger={chegou}
        className={className}
        realce={realce}
        realceClassName={realceClassName}
      >
        {texto}
      </TextEffect>
    </>
  );
}
