import Image from "next/image";
import Link from "next/link";

type Props = {
  href?: string;
  className?: string;
  /** Altura em px; a largura segue a proporção da arte. */
  altura?: number;
  prioridade?: boolean;
};

const PROPORCAO = 679 / 207;

export function Logo({ href = "/", className, altura = 28, prioridade }: Props) {
  return (
    <Link href={href} className={className} aria-label="inkgestao, página inicial">
      <Image
        src="/brand/inkgestao-logo.png"
        className="brightness-200 grayscale"
        alt="inkgestao"
        width={Math.round(altura * PROPORCAO)}
        height={altura}
        priority={prioridade}
      />
    </Link>
  );
}

export function Icone({ tamanho = 32, className }: { tamanho?: number; className?: string }) {
  return (
    <Image
      src="/brand/inkgestao-icone.png"
      alt=""
      width={tamanho}
      height={Math.round(tamanho * (207 / 201))}
      className={`brightness-200 grayscale ${className ?? ""}`}
    />
  );
}
