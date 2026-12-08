import { HEX_COR_FAIXA } from "@/lib/calculo/motor-producao";
import type { CorFaixa } from "@/lib/types/dominio";

export function FaixaIcone({
  cor,
  className = "h-7 w-2.5",
}: {
  cor: CorFaixa | string;
  className?: string;
}) {
  const hex = HEX_COR_FAIXA[cor as CorFaixa] || "#A88332";
  const ponteira = cor === "Preta" ? "#DC2626" : "#111315";

  return (
    <svg
      viewBox="0 0 12 32"
      className={`${className} shrink-0 rounded-sm shadow-2xs`}
      aria-label={`Faixa ${cor}`}
    >
      <rect
        x="0.5"
        y="0.5"
        width="11"
        height="31"
        rx="2"
        fill={hex}
        stroke="#00000033"
        strokeWidth="1"
      />
      {/* Ponteira (grauzeira) */}
      <rect x="1" y="17" width="10" height="7" fill={ponteira} />
    </svg>
  );
}
