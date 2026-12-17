import orlaSala from "@/assets/img/demo-orla-sala.webp";
import orlaSuite from "@/assets/img/demo-orla-suite.webp";
import litoralPiscina from "@/assets/img/demo-litoral-piscina.webp";
import norteCozinha from "@/assets/img/demo-zona-norte-cozinha.webp";
import norteSuite from "@/assets/img/demo-zona-norte-suite.webp";
import compactoEstudio from "@/assets/img/demo-compacto-estudio.webp";
import compactoQuarto from "@/assets/img/demo-compacto-quarto.webp";
import coberturaSala from "@/assets/img/demo-cobertura-sala.webp";
import coberturaEscada from "@/assets/img/demo-cobertura-escada.webp";
import praiaCasa from "@/assets/img/demo-praia-casa.webp";
import praiaLazer from "@/assets/img/demo-praia-lazer.webp";
import portoGalinhas from "@/assets/img/porto-galinhas.webp";
import type { PropertyMedia } from "@/types/property";

// Fotos de referência visual. Nenhuma mostra o imóvel fictício ao qual está associada.
export const DEMO_MEDIA: Record<string, PropertyMedia[]> = {
  "demo-orla-sul-01": [
    { id: "ex-orla-sala", src: orlaSala, alt: "Sala clara com janelas amplas. Foto de demonstração, não é deste imóvel.", caption: "Sala de referência · foto demonstrativa, não corresponde ao imóvel" },
    { id: "ex-orla-suite", src: orlaSuite, alt: "Quarto de tons neutros. Foto de demonstração, não é deste imóvel.", caption: "Quarto de referência · foto demonstrativa" },
  ],
  "demo-litoral-sul-02": [
    { id: "ex-litoral-piscina", src: litoralPiscina, alt: "Área de piscina tropical. Foto de demonstração, não é deste imóvel.", caption: "Lazer de referência · foto demonstrativa, não corresponde ao imóvel" },
    { id: "ex-litoral-regiao", src: portoGalinhas, alt: "Praia de Porto de Galinhas, contexto regional. Não é o endereço deste imóvel.", caption: "Foto contextual do litoral sul · não é o empreendimento" },
  ],
  "demo-zona-norte-03": [
    { id: "ex-norte-cozinha", src: norteCozinha, alt: "Cozinha contemporânea. Foto de demonstração, não é deste imóvel.", caption: "Cozinha de referência · foto demonstrativa, não corresponde ao imóvel" },
    { id: "ex-norte-suite", src: norteSuite, alt: "Quarto contemporâneo. Foto de demonstração, não é deste imóvel.", caption: "Quarto de referência · foto demonstrativa" },
  ],
  "demo-compacto-04": [
    { id: "ex-compacto-estudio", src: compactoEstudio, alt: "Estúdio compacto com móveis claros. Foto de demonstração, não é deste imóvel.", caption: "Estúdio de referência · foto demonstrativa, não corresponde ao imóvel" },
    { id: "ex-compacto-quarto", src: compactoQuarto, alt: "Dormitório compacto. Foto de demonstração, não é deste imóvel.", caption: "Quarto de referência · foto demonstrativa" },
  ],
  "demo-cobertura-05": [
    { id: "ex-cobertura-sala", src: coberturaSala, alt: "Sala de dois pavimentos com escada. Foto de demonstração, não é deste imóvel.", caption: "Sala de referência · foto demonstrativa, não corresponde ao imóvel" },
    { id: "ex-cobertura-escada", src: coberturaEscada, alt: "Escada em residência contemporânea. Foto de demonstração, não é deste imóvel.", caption: "Escada de referência · foto demonstrativa" },
  ],
  "demo-lancamento-06": [
    { id: "ex-praia-casa", src: praiaCasa, alt: "Fachada de casa perto da praia. Foto de demonstração, não é deste imóvel nem do litoral sul de Pernambuco.", caption: "Casa de referência · foto demonstrativa, não corresponde ao imóvel" },
    { id: "ex-praia-lazer", src: praiaLazer, alt: "Piscina e jardim tropicais. Foto de demonstração, não é deste imóvel.", caption: "Área de lazer de referência · foto demonstrativa" },
  ],
};

export const DEMO_MEDIA_SOURCES = new Set(Object.values(DEMO_MEDIA).flat().map((photo) => photo.src));