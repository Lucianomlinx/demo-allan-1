# Site de Allan Sales — Corretor de Imóveis (Recife/PE e Litoral Sul)

Aplicação construída em React 19 + Vite 7 + Tailwind CSS v4 + Motion (`motion/react`) + `lucide-react` (traço 1.75), compilada em arquivo único estático via `vite-plugin-singlefile`, respeitando a preferência de movimento reduzido do sistema (`MotionConfig reducedMotion="user"`).

## Identidade visual aplicada e fotografia

- **Paleta executiva de alto contraste** (centralizada em `src/index.css`, com geometria retangular limpa de `4px`):
  - **Obsidiana e carvão:** `#111214` (`--dark`), `#191A1E` (`--dark-surface`), `#1A1B1F` (`--primary`) e `#090A0C` (`--dark-deep`) na abertura, destaques, seção *Sobre*, contato, cabeçalhos internos e rodapé.
  - **Superfícies claras arquitetônicas:** `#F4F4F5` (`--background`), `#FFFFFF` (`--surface`) e `#ECECEF` (`--surface-elevated`) na faixa de assinatura/pilares, nos painéis inferiores dos cartões de imóvel, em *Regiões*, *Dúvidas* e no corpo do catálogo e do `/admin`.
  - **Dourado escovado:** `#C89E52` (`--accent`) / `#D4AE68` (`--accent-bright`) em botões de destaque, filetes e textos sobre escuro; `#805E22` (`--accent-ink`) sobre fundo claro (contraste AA).
  - **Verde funcional de WhatsApp:** `#0E7A3E` (`--cta-action`) / `#0B6534` (`--cta-action-hover`) na barra fixa do celular e nos botões de envio de formulário.
- **Tipografia local embutida:** **Plus Jakarta Sans** (300–700, títulos e assinatura em contraste negrito + leve) e **Inter** (300–700, corpo, botões, etiquetas e valores com `tabular-nums`).
- **Marca provisória:** assinatura tipográfica **Allan** *Sales* (negrito + leve) com traço dourado e monograma quadrado `AS` no rodapé e no ícone da aba.
- **Retrato de Allan Sales:** foto real do perfil comercial do WhatsApp (`558197390270`), salva localmente em `src/assets/img/allan-perfil.webp` (483×483, 18 KB) e recortada em `src/assets/img/allan-recorte.webp` (560×560, 24 KB, fundo transparente) para destaque direto na abertura sobre a vista aérea do Recife ao entardecer, além de moldura ampliada na seção *Sobre*.
- **Imagens e dados de demonstração:** a abertura usa uma cena aérea panorâmica ilustrativa do Recife ao entardecer (`recife-abertura.webp`, sem vídeo pesado), e os 6 empreendimentos demonstrativos incluem de 3 a 4 imagens ilustrativas cada em WebP `4:3` (10 cenas arquitetônicas + 4 fotos regionais de Pernambuco), além de valores (venda, condomínio e IPTU), áreas privativa e total, quartos, suítes, banheiros, vagas, previsão de entrega, posição solar, diferenciais e ficha técnica — todos sinalizados como *Demonstração / Imagem ilustrativa*. Caso um imóvel fique sem foto no `/admin`, o bloco tipográfico vinho → escuro com filete dourado continua funcionando automaticamente.

## Rotas disponíveis

- `#/` — Página inicial completa (navegação, abertura, busca rápida integrada ao catálogo, imóveis em destaque, categorias com contagem, regiões atendidas, como funciona e blocos de confiança, apresentação de Allan Sales, perguntas frequentes, formulário de contato e rodapé).
- `#/imoveis` — Catálogo completo com busca livre e filtros reais (localização, tipo, finalidade, categoria, faixa de valor, quartos e ordenação), sincronizados com o endereço da página (incluindo recarregamento e compartilhamento).
- `#/imoveis/:slug` — Página individual do imóvel com galeria interativa, ampliação em tela cheia, espaço de vídeo (YouTube/Vimeo via HTTPS quando cadastrado), características, descrição, diferenciais, mapa aproximado carregado sob demanda, compartilhamento, abas de agendamento de visita e interesse pelo WhatsApp, e imóveis semelhantes.
- `#/privacidade` — Política de privacidade adequada ao comportamento real do site (sem envio de formulários a servidor remoto).
- `/admin` (ou `#/admin`, com atalhos diretos `/admin/imoveis`, `/admin/informacoes`, `/admin/avaliacoes`, `/admin/midia` e `/admin/pendencias`) — Painel administrativo com trava de acesso sem senha padrão no código. Quando `VITE_ADMIN_ACCESS_HASH` (SHA-256 em hexadecimal) não está definido, abre em modo local neste navegador (`localStorage`), oferecendo:
  - **Imóveis:** busca, filtros (visibilidade, região e tipo), criar, editar, duplicar como rascunho, destacar, publicar/ocultar e excluir (desvinculando automaticamente eventuais avaliações ligadas ao imóvel).
  - **Informações dos imóveis:** edição rápida por imóvel com indicador de preenchimento (código, construtora, estágio, previsão de entrega, disponibilidade, valor, condomínio, IPTU anual, área privativa/total, quartos/suítes/banheiros/vagas, andar, posição solar, bairro, cidade, endereço, legenda e coordenadas do mapa, diferenciais, ficha técnica personalizada e anotação interna privada).
  - **Avaliações:** começa vazia (`[]`, sem nenhuma avaliação inventada); permite adicionar, editar, escolher nota de 1 a 5 estrelas, vincular a um imóvel ou ao atendimento geral, destacar na inicial, publicar/ocultar e excluir. As seções públicas de avaliações aparecem automaticamente somente quando há pelo menos uma avaliação publicada.
  - **Mídia:** galeria consolidada com filtro por imóvel e por imagens enviadas do aparelho, definição de capa, atalho para o editor e remoção (ao remover a última foto, o imóvel volta a exibir o bloco tipográfico vinho e dourado).
  - **Cópia de segurança e restauração:** baixar e importar cópia completa em JSON (imóveis + avaliações), além de restaurar os exemplos iniciais.

## Limitações da arquitetura estática (APIs e servidor)

Como este projeto compila para um único `dist/index.html` estático sem servidor:
- Não há rotas de servidor ativas para recebimento de contato, listagem/persistência de mídia, envio de arquivos em nuvem, verificação de saúde ou geração dinâmica de imagem social.
- Os formulários montam a mensagem no aparelho do visitante e abrem o WhatsApp oficial de Allan Sales.
- A camada de persistência em `src/lib/storage.ts` concentra as operações de leitura e gravação para facilitar a troca por chamadas de servidor quando o projeto for publicado em ambiente com banco de dados.
- Nenhuma senha padrão, segredo ou chave privada foi inserido no código.

## O que falta confirmar com Allan Sales antes de publicar

1. **Foto oficial (confirmação)** — o site já exibe a foto real do perfil comercial do WhatsApp (`src/assets/img/allan-perfil.webp`, 483×483). Confirmar com Allan se mantém esta imagem ou substituir por uma versão em maior resolução (ou outra foto do Instagram).
2. **Registro CRECI** — o código `12345-F` consta apenas como referência pendente em `src/config/site.ts` (`confirmed: false`) e **não** é exibido como credencial real no site público. Confirmar o número ativo no CRECI-PE antes de publicar.
3. **Número de vendas do perfil** — a frase `+R$ 40 milhões em vendas em 2025` está marcada como dado do perfil pendente de confirmação. Manter apenas se confirmada por Allan Sales; caso contrário, remover.
4. **Empreendimentos reais de destaque** — os 6 imóveis iniciais em `src/data/properties.ts` são **modelos de demonstração** com valores, metragens, endereços aproximados e fotos ilustrativas. Substituir por imóveis reais autorizados.
5. **Regiões de atuação** — confirmar a lista exata de bairros do Recife e praias/municípios do litoral sul de Pernambuco atendidos presencialmente.
6. **Identidade visual oficial e logotipo** — enviar cores, fontes e logotipo oficiais (se houver) para ajustar `src/index.css` e o cabeçalho.
7. **Endereço oficial da MLINX** — o link `Desenvolvido por MLINX` no rodapé está clicável e aponta provisoriamente para uma busca pública. Atualizar `credits.developerUrl` em `src/config/site.ts`.
8. **Correio eletrônico oficial, domínio e servidor** — se houver correio eletrônico de atendimento, domínio próprio ou servidor para salvar o catálogo e autenticar a área do corretor, atualizar `src/config/site.ts` e `src/pages/PrivacyPage.tsx`.

## Arquivos principais

- `src/config/site.ts` — fonte central de marca, contato, Instagram, WhatsApp, pendências e créditos.
- `src/lib/whatsapp.ts` — geração de endereços e mensagens do WhatsApp (geral, por assunto, por imóvel, formulário de contato e agendamento de visita).
- `src/lib/router.tsx` — navegação entre rotas e sincronização dos filtros na URL.
- `src/lib/format.ts` — formatação de valores, áreas, filtros, ordenação e imóveis semelhantes.
- `src/lib/media.ts` — biblioteca local otimizada em WebP, validação/compressão de imagens enviadas e validação de vídeos.
- `src/lib/storage.ts` — persistência local no navegador (com tratamento de erro e restauração dos exemplos).
- `src/lib/auth.ts` — trava de acesso via hash configurado em variável de ambiente (sem senha padrão).
