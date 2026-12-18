"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ClipboardSignature,
  FileText,
  GraduationCap,
  Menu,
  Package,
  Rocket,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const CHAVE = "inkgestao:tutorial-visto";
const EVENTO = "inkgestao:abrir-tutorial";

type Passo = { icone: LucideIcon; titulo: string; tem: string; fazer: string[] };

const PASSOS: Passo[] = [
  {
    icone: GraduationCap,
    titulo: "Bem-vindo ao inkgestao",
    tem: "Em um minuto a gente mostra onde fica cada coisa no sistema e o que fazer em cada lugar.",
    fazer: [
      "Use Próximo e Voltar para andar pelo tutorial.",
      "Se preferir explorar sozinho, toque em Pular tutorial. Dá para ver de novo quando quiser, no menu.",
    ],
  },
  {
    icone: Users,
    titulo: "1. Clientes",
    tem: "O menu segue o caminho de cada cliente. Começa aqui: quem entrou em contato vira um cadastro, com telefone, Instagram e todo o histórico.",
    fazer: [
      "Toque em Cadastrar cliente. Nome e WhatsApp já bastam; o telefone sai no formato certo enquanto você digita.",
      "Na página do cliente tem o botão do WhatsApp para falar com ele na hora.",
    ],
  },
  {
    icone: FileText,
    titulo: "2. Orçamentos",
    tem: "O cliente pediu um valor? O orçamento guarda a ideia, o local do corpo, o tamanho e o preço combinado.",
    fazer: [
      "Toque em Fazer orçamento e mande pelo WhatsApp com um toque.",
      "Quando o cliente aprovar, toque em Agendar sessão: cliente, valor e sinal já vão preenchidos para a agenda.",
    ],
  },
  {
    icone: CalendarDays,
    titulo: "3. Agenda",
    tem: "O calendário do estúdio. No mês você vê os dias com sessão; na semana, os horários livres e ocupados.",
    fazer: [
      "Toque num dia para ver as sessões dele, e numa sessão para registrar sinal, pagamento ou concluir.",
      "Sessão já paga fica verde, com Pago escrito do lado.",
    ],
  },
  {
    icone: ClipboardSignature,
    titulo: "4. Anamnese e termos",
    tem: "No dia da tatuagem, o cliente responde a ficha de saúde e assina o termo de responsabilidade.",
    fazer: [
      "Abra Nova ficha e passe o celular ou tablet para o cliente responder e assinar com o dedo.",
      "A ficha assinada fica guardada na página do cliente.",
    ],
  },
  {
    icone: Wallet,
    titulo: "Dinheiro: financeiro e comissões",
    tem: "Tudo o que entrou e saiu no mês, e quanto o estúdio lucrou. Em Comissões, quanto pagar a cada tatuador da equipe.",
    fazer: [
      "Os pagamentos das sessões entram sozinhos. Você só lança as despesas, como aluguel e material.",
      "Quando pagar um tatuador, registre o acerto em Comissões. Ele já entra nas despesas.",
    ],
  },
  {
    icone: Package,
    titulo: "Cadastros do estúdio",
    tem: "Serviços, Equipe e Estoque ficam no fim do menu: você arruma uma vez e só mexe quando algo mudar.",
    fazer: [
      "Em Serviços, cadastre os tipos de trabalho com preço e duração: a agenda já preenche sozinha.",
      "Em Equipe, cada tatuador ganha uma cor na agenda e a sua comissão. No Estoque, o sistema avisa quando algo está acabando.",
    ],
  },
  {
    icone: Menu,
    titulo: "Onde fica cada coisa",
    tem: "No computador, o menu fica do lado esquerdo, na ordem do trabalho: atendimento (com os passos 1 a 4), dinheiro e cadastros. No celular, use a barra de baixo e o botão Menu para ver tudo.",
    fazer: [
      "No celular, o botão Adicionar abre os atalhos: cadastrar cliente, fazer orçamento, marcar sessão e lançar despesa.",
      "Em Configurações você coloca o nome e o WhatsApp do estúdio. Em Minha assinatura, vê e renova o seu plano.",
    ],
  },
  {
    icone: Rocket,
    titulo: "Por onde começar",
    tem: "Antes do primeiro cliente, arrume os cadastros do estúdio. Depois é só seguir os passos do menu.",
    fazer: [
      "Em Serviços, cadastre os tipos de trabalho que você faz.",
      "Em Equipe, cadastre quem tatua no estúdio (você também).",
      "Depois, siga o atendimento: cadastre o cliente, faça o orçamento e marque a sessão.",
    ],
  },
];

/** Abre o tutorial de qualquer lugar (ex.: botão "Ver o tutorial de novo"). */
export function abrirTutorial() {
  window.dispatchEvent(new Event(EVENTO));
}

export function Tutorial({ abrirSozinho }: { abrirSozinho: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [passo, setPasso] = useState(0);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    const abrir = () => {
      setPasso(0);
      if (!dialogo.open) dialogo.showModal();
    };
    window.addEventListener(EVENTO, abrir);
    // primeira visita: a conta ainda não marcou como visto e este aparelho também não
    if (abrirSozinho && localStorage.getItem(CHAVE) !== "1" && !dialogo.open) dialogo.showModal();
    return () => window.removeEventListener(EVENTO, abrir);
  }, [abrirSozinho]);

  function concluir() {
    ref.current?.close();
    localStorage.setItem(CHAVE, "1");
    // guarda na conta para não aparecer de novo em outro aparelho
    createClient()
      .auth.updateUser({ data: { tutorial_visto: true } })
      .catch(() => {});
  }

  const p = PASSOS[passo];
  const I = p.icone;
  const ultimo = passo === PASSOS.length - 1;

  return (
    <dialog
      ref={ref}
      aria-labelledby="tutorial-titulo"
      onCancel={(e) => {
        // Esc também conta como "pular"
        e.preventDefault();
        concluir();
      }}
      className="m-auto w-[min(38rem,calc(100%-1.5rem))] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-card border border-borda bg-superficie p-0 text-texto shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-suave">
            Passo {passo + 1} de {PASSOS.length}
          </p>
          <button
            type="button"
            onClick={concluir}
            className="inline-flex h-11 items-center gap-1.5 rounded-[4px] border border-borda px-3.5 font-medium text-suave hover:border-tinta hover:text-texto"
          >
            <X className="size-4" aria-hidden="true" />
            Pular tutorial
          </button>
        </div>

        <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${PASSOS.length}, minmax(0, 1fr))` }} aria-hidden="true">
          {PASSOS.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-colors duration-300 ${i <= passo ? "bg-tinta" : "bg-superficie-2"}`} />
          ))}
        </div>

        <div key={passo} className="entrada mt-7">
          <span className="flex size-14 items-center justify-center rounded-[4px] border-[1.5px] border-dashed border-tinta/70">
            <I className="size-7 text-tinta-clara" strokeWidth={1.5} />
          </span>
          <h2 id="tutorial-titulo" className="titulo-app mt-5 text-[1.75rem]">
            {p.titulo}
          </h2>
          <p className="mt-2 text-lg leading-relaxed text-suave">{p.tem}</p>

          <p className="mt-5 font-semibold">{passo === 0 ? "Como funciona" : ultimo ? "Faça nesta ordem" : "O que fazer aqui"}</p>
          <ul className="mt-2 space-y-2.5">
            {p.fazer.map((f) => (
              <li key={f} className="flex gap-3 text-[1.0625rem] leading-relaxed">
                <span aria-hidden="true" className="mt-[0.6rem] size-2 shrink-0 rounded-full bg-tinta" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          {passo > 0 ? (
            <button type="button" onClick={() => setPasso(passo - 1)} className="btn-secondary">
              Voltar
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => (ultimo ? concluir() : setPasso(passo + 1))}
            className="btn-primary sm:min-w-44"
            autoFocus
          >
            {ultimo ? "Começar a usar" : "Próximo"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Botão para rever o tutorial depois de pular ou terminar. */
export function BotaoTutorial({ className }: { className?: string }) {
  return (
    <button type="button" onClick={abrirTutorial} className={className}>
      <GraduationCap className="size-5" strokeWidth={1.75} />
      Ver o tutorial de novo
    </button>
  );
}
