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
    <section className="bg-cream py-10 sm:py-14 lg:py-16">
      <Container className="max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-muted transition hover:text-forest"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Voltar para o início
        </Link>

        <Reveal className="mt-6">
          <Eyebrow number="01">Privacidade</Eyebrow>
          <h1 className="mt-3 font-display text-[2.3rem] leading-[1.04] text-forest sm:text-[3rem]">
            Política de <em className="italic text-clay-deep">privacidade.</em>
          </h1>
          <p className="mt-3 text-[0.84rem] text-muted">{SITE_CONFIG.privacy.updatedAt}.</p>
        </Reveal>

        <Reveal
          delay={0.08}
          className="mt-8 space-y-8 rounded-[1.25rem] border border-line bg-paper p-6 text-[0.95rem] leading-[1.78] text-muted shadow-soft sm:p-10"
        >
          <section className="space-y-3">
            <h2 className="font-display text-[1.6rem] leading-tight text-forest">
              1. Quem responde por este site
            </h2>
            <p>
              Este site apresenta o atendimento de{" "}
              <strong className="font-medium text-forest">{SITE_CONFIG.brand.name}</strong>,{" "}
              {SITE_CONFIG.brand.role.toLowerCase()} independente com atuação em{" "}
              {SITE_CONFIG.brand.regionFull}. {SITE_CONFIG.brand.independenceNotice}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.6rem] leading-tight text-forest">
              2. O que acontece com os formulários
            </h2>
            <p>
              Os formulários de contato, interesse em imóvel e sugestão de visita{" "}
              <strong className="font-medium text-forest">
                não enviam nem guardam dados pessoais em servidor remoto
              </strong>
              . Quando você preenche os campos e clica no botão de envio, o texto é montado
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
            <h2 className="font-display text-[1.6rem] leading-tight text-forest">
              3. Dados guardados no próprio navegador
            </h2>
            <p>
              Na área pública, este site não instala ferramentas de rastreamento publicitário nem
              grava dados pessoais do visitante no navegador. Os filtros escolhidos no catálogo
              aparecem apenas no endereço da barra do navegador para facilitar o compartilhamento.
            </p>
            <p>
              Na área do corretor (em modo de demonstração local), alterações de teste nos imóveis,
              imagens enviadas e avaliações cadastradas ficam armazenadas exclusivamente no
              armazenamento local do seu navegador, sem envio para terceiros, e podem ser apagadas pelo
              botão de restauração ou pelas configurações do navegador.
            </p>
            <p>
              Avaliações cadastradas só aparecem ao público após confirmação de autenticidade e
              autorização. Não há avaliações de exemplo publicadas. Antes de cadastrar um relato,
              confirme com a pessoa a permissão para divulgar seu nome, cidade e texto.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.6rem] leading-tight text-forest">
              4. Serviços externos abertos por sua escolha
            </h2>
            <p>
              Ao clicar em botões que levam para o WhatsApp, para o perfil{" "}
              {SITE_CONFIG.contact.instagramHandle} no Instagram, para o crédito da{" "}
              {SITE_CONFIG.credits.developerName}, para carregar o mapa da região ou para reproduzir
              um vídeo externo cadastrado, a navegação passa a seguir as regras de privacidade de
              cada um desses serviços.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-[1.6rem] leading-tight text-forest">
              5. Seus direitos e canal de contato
            </h2>
            <p>
              Conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar
              esclarecimentos, correção ou exclusão de informações compartilhadas durante o
              atendimento diretamente pelo WhatsApp de {SITE_CONFIG.brand.name}.
            </p>
            <p className="text-[0.84rem]">
              Observação: ainda não há endereço de correio eletrônico oficial configurado para este
              site; o canal direto disponível é o WhatsApp abaixo.
            </p>
            <div className="pt-2">
              <a
                href={whatsappUrlAbout("Tenho uma dúvida sobre privacidade e dados.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-cta-action px-5 py-3 text-[0.88rem] font-semibold text-white transition-colors hover:bg-cta-action-hover"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Falar pelo WhatsApp ({SITE_CONFIG.contact.whatsappDisplay})
              </a>
            </div>
          </section>
        </Reveal>
      </Container>
    </section>
  );
}
