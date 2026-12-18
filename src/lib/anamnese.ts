// Perguntas da ficha de anamnese (briefing, item 7).
// "risco" marca respostas que pedem atenção do tatuador antes da sessão.

export const PERGUNTAS = [
  { id: "maior_idade", texto: "Tem 18 anos ou mais?", risco: "nao" },
  { id: "alergia", texto: "Tem alguma alergia (látex, pomadas, metais, tintas)?", risco: "sim", detalhe: true },
  { id: "medicamentos", texto: "Usa algum medicamento contínuo?", risco: "sim", detalhe: true },
  { id: "anticoagulante", texto: "Usa anticoagulante ou AAS?", risco: "sim" },
  { id: "diabetes", texto: "Tem diabetes?", risco: "sim" },
  { id: "pressao", texto: "Tem pressão alta ou baixa?", risco: "sim" },
  { id: "cardiaco", texto: "Tem problema cardíaco?", risco: "sim" },
  { id: "gravidez", texto: "Está grávida ou amamentando?", risco: "sim" },
  { id: "hepatite_hiv", texto: "Tem hepatite, HIV ou outra doença transmissível pelo sangue?", risco: "sim" },
  { id: "pele", texto: "Tem doença de pele na região (psoríase, dermatite, vitiligo)?", risco: "sim" },
  { id: "queloide", texto: "Já teve queloide ou cicatrização difícil?", risco: "sim" },
  { id: "desmaio", texto: "Já desmaiou ou passou mal em procedimentos com agulha?", risco: "sim" },
  { id: "alcool", texto: "Consumiu álcool ou drogas nas últimas 24 horas?", risco: "sim" },
] as const;

export type Respostas = Record<string, { resposta: "sim" | "nao"; detalhe?: string }>;

export function alertas(respostas: Respostas) {
  return PERGUNTAS.filter((p) => respostas[p.id]?.resposta === p.risco);
}

export const TERMO = `Declaro que as informações acima são verdadeiras e que fui informado(a) sobre o procedimento de tatuagem, seus riscos (como infecção, alergia e variação na cicatrização) e os cuidados necessários após a sessão. Autorizo a realização do procedimento e assumo a responsabilidade de seguir as orientações de cuidado. Estou ciente de que o resultado depende também da minha pele e dos cuidados pós-procedimento.`;

export const TERMO_IMAGEM = `Autorizo o estúdio a fotografar a tatuagem e a usar as imagens em portfólio e redes sociais, sem exibir meu rosto sem consentimento adicional.`;
