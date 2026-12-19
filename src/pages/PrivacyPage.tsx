import { ArrowLeftIcon, WhatsAppIcon } from "@/components/Icons";
import { Reveal } from "@/components/Motion";
import { Container, Eyebrow } from "@/components/ui";
import { SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Link } from "@/lib/router";
import { whatsappUrlAbout } from "@/lib/whatsapp";

export function PrivacyPage() {
  useDocumentMeta(
    `Política de Privacidade | ${SITE_CONFIG.brand.name}`,
    `Como os dados e mensagens são tratados no site de ${SITE_CONFIG.brand.name}, corretor de imóveis em ${SITE_CONFIG.brand.regionFull}.`,
  );

  return (
    <>
      <section className="stone-dark relative overflow-hidden border-b border-white/10 py-10 text-white sm:py-14">
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />
        <Container className="relative max-w-3xl">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-text-on-dark-muted transition-colors hover:text-accent"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Voltar para o início
          </Link>

          <Reveal className="mt-5">
            <Eyebrow tone="dark">Privacidade</Eyebrow>
            <h1 className="mt-2.5 font-display text-[clamp(1.75rem,7vw,2.45rem)] leading-[1.08] font-bold tracking-[-0.015em] break-words text-white">
              Política de privacidade
            </h1>
            <p className="mt-2 text-[0.875rem] text-text-on-dark-muted">
              {SITE_CONFIG.privacy.updatedAt}.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="bg-background py-10 sm:py-14">
        <Container className="max-w-3xl">
          <Reveal
            delay={0.04}
            className="space-y-7 rounded-[4px] border border-border bg-surface p-5 text-[0.9375rem] leading-[1.68] text-text-muted shadow-[var(--shadow-card)] sm:space-y-8 sm:p-10 sm:text-[1rem]"
          >
          <section className="space-y-3">
            <h2 className="font-display text-[1.5rem] leading-tight font-semibold text-primary">
              1. Quem responde por este site
            </h2>
            <p>
              Este site apresenta o atendimento de{" "}
              <strong className="font-semibold text-text-primary">{SITE_CONFIG.brand.name}</strong>,{" "}
              {SITE_CONFIG.brand.role.toLowerCase()} independente com atuação em{" "}
              {SITE_CONFIG.brand.regionFull}. {SITE_CONFIG.brand.independenceNotice}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.5rem] leading-tight font-semibold text-primary">
              2. O que acontece com os formulários
            </h2>
            <p>
              Os formulários de contato, interesse em imóvel e sugestão de visita{" "}
              <strong className="font-semibold text-text-primary">
                não enviam nem guardam dados pessoais em servidor remoto
              </strong>
              . Quando você preenche os campos e toca no botão de envio, o texto é montado
              diretamente no seu aparelho e aberto no WhatsApp oficial de{" "}
              {SITE_CONFIG.brand.name} ({SITE_CONFIG.contact.whatsappDisplay}). Você revisa a
              mensagem inteira e decide se quer enviá-la.
            </p>
            <p>
              Caso no futuro seja conectado um servidor para recebimento de formulários ou banco de
              dados de clientes, esta página deverá ser atualizada antes da publicação.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.5rem] leading-tight font-semibold text-primary">
              3. Dados guardados no próprio navegador
            </h2>
            <p>
              Na área pública, este site não instala ferramentas de rastreamento publicitário nem
              grava dados pessoais do visitante no navegador. Os filtros escolhidos no catálogo
              aparecem apenas no endereço da barra do navegador para facilitar o compartilhamento.
            </p>
            <p>
              No painel administrativo (/admin), alterações de imóveis, informações técnicas,
              avaliações cadastradas e imagens enviadas ficam armazenadas exclusivamente na memória
              local do seu próprio navegador, sem envio para terceiros, e podem ser apagadas a
              qualquer momento pelo botão de restauração ou pelas configurações do navegador.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.5rem] leading-tight font-semibold text-primary">
              4. Serviços externos abertos por sua escolha
            </h2>
            <p>
              Ao tocar em botões que levam para o WhatsApp, para o perfil{" "}
              {SITE_CONFIG.contact.instagramHandle} no Instagram, para o crédito da{" "}
              {SITE_CONFIG.credits.developerName}, para carregar o mapa da região ou para reproduzir
              um vídeo externo cadastrado, a navegação passa a seguir as regras de privacidade de
              cada um desses serviços.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.5rem] leading-tight font-semibold text-primary">
              5. Seus direitos e canal de contato
            </h2>
            <p>
              Conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar
              esclarecimentos, correção ou exclusão de informações compartilhadas durante o
              atendimento diretamente pelo WhatsApp de {SITE_CONFIG.brand.name}.
            </p>
            <p className="text-[0.875rem]">
              Observação: ainda não há endereço de correio eletrônico oficial configurado para este
              site; o canal direto disponível é o WhatsApp abaixo.
            </p>
            <div className="pt-2">
              <a
                href={whatsappUrlAbout("Tenho uma dúvida sobre privacidade e dados.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp w-full text-[0.84rem] sm:w-auto sm:text-[0.9375rem]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                <span>Falar pelo WhatsApp ({SITE_CONFIG.contact.whatsappDisplay})</span>
              </a>
            </div>
          </section>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
