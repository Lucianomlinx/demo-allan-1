# Site de Allan Sales — Corretor de Imóveis (Recife e Litoral Sul/PE)

Aplicação construída em React 19 + Vite 7 + Tailwind CSS v4 + Motion (`motion/react`), compilada em arquivo único estático via `vite-plugin-singlefile`, respeitando a preferência de movimento reduzido do sistema (`MotionConfig reducedMotion="user"`).

## Nota sobre o ambiente, identidade e foto de perfil

- Neste ambiente (`/home/user/sandbox`), a pasta `Neves_Correto` **não estava presente** (portanto não pôde ser inspecionada nem alterada) e o projeto `Allan_Sales` existente era a base estática React + Vite sem servidor.
- O perfil `https://www.instagram.com/allansales.ne/` exige acesso com conta para leitura pública no Instagram. Em contrapartida, a foto de perfil comercial oficial de Allan Sales foi obtida diretamente da prévia pública do link confirmado `https://wa.me/558197390270` (`Allan Sales Moura Dubeux`, conta comercial), salva localmente em `src/assets/img/allan-perfil.webp` (483×483, 18 KB, sem depender de link externo que expire).
- A direção visual agora segue `DESIGN_SYSTEM.md`: marfim, vinho e dourado com Fraunces e Inter locais e ícones Lucide. Os tons observados são aproximados; a assinatura tipográfica segue provisória até aprovação de Allan.

## Rotas disponíveis

- `#/` — Página inicial completa (navegação, abertura, busca rápida integrada ao catálogo, imóveis em destaque, categorias com contagem, regiões atendidas, como funciona e blocos de confiança, apresentação de Allan Sales, perguntas frequentes, formulário de contato e rodapé).
- `#/imoveis` — Catálogo completo com busca livre e filtros reais (localização, tipo, finalidade, categoria, faixa de valor, quartos e ordenação), sincronizados com o endereço da página (incluindo recarregamento e compartilhamento).
- `#/imoveis/:slug` — Página individual do imóvel com galeria interativa, ampliação em tela cheia, espaço de vídeo (YouTube/Vimeo via HTTPS quando cadastrado), características, descrição, diferenciais, mapa aproximado carregado sob demanda, compartilhamento, abas de agendamento de visita e interesse pelo WhatsApp, e imóveis semelhantes.
- `#/privacidade` — Política de privacidade adequada ao comportamento real do site (sem envio de formulários a servidor remoto).
- `#/admin` (ou `/admin` em hospedagem com retorno para `index.html`) — Área do corretor com trava de acesso sem senha padrão no código. Quando `VITE_ADMIN_ACCESS_HASH` (SHA-256 em hexadecimal) não está definido, abre em modo de demonstração local (dados salvos no `localStorage` do navegador). Permite listar, filtrar, criar, editar, destacar, ocultar e excluir imóveis; editar preço, características, localização aproximada, descrição, vídeo e fotos; enviar/reordenar imagens; criar, editar e excluir avaliações; e consultar pendências.

## Limitações da arquitetura estática (APIs e servidor)

Como este projeto compila para um único `dist/index.html` estático sem servidor:
- Não há rotas de servidor ativas para recebimento de contato, listagem/persistência de mídia, envio de arquivos em nuvem, verificação de saúde ou geração dinâmica de imagem social.
- Os formulários montam a mensagem no aparelho do visitante e abrem o WhatsApp oficial de Allan Sales.
- A camada de persistência em `src/lib/storage.ts` concentra as operações de leitura e gravação de imóveis e avaliações para facilitar a troca por chamadas de servidor quando o projeto for publicado em ambiente com banco de dados. Alterações locais não são compartilhadas entre dispositivos e a trava no navegador não substitui autenticação no servidor.
- Avaliações começam vazias, só são publicadas após confirmação de origem e autorização; avaliações ligadas a imóveis demonstrativos não podem ser publicadas. A exclusão de um imóvel remove as avaliações ligadas a ele no navegador.
- Nenhuma senha padrão, segredo ou chave privada foi inserido no código.

## O que falta confirmar com Allan Sales antes de publicar

1. **Foto oficial (confirmação)** — o site já exibe a foto real do perfil comercial do WhatsApp (`src/assets/img/allan-perfil.webp`, 483×483). Confirmar com Allan se mantém esta imagem ou substituir por uma versão em maior resolução (ou outra foto do Instagram).
2. **Registro CRECI** — o código `12345-F` consta apenas como referência pendente em `src/config/site.ts` (`confirmed: false`) e **não** é exibido como credencial real no site público. Confirmar o número ativo no CRECI-PE antes de publicar.
3. **Número de vendas do perfil** — a frase `+R$ 40 milhões em vendas em 2025` está marcada como dado do perfil pendente de confirmação. Manter apenas se confirmada por Allan Sales; caso contrário, remover.
4. **Empreendimentos reais de destaque** — os 6 imóveis iniciais em `src/data/properties.ts` são **modelos de demonstração** com valores, áreas, quartos, suítes e vagas ilustrativos. Por solicitação posterior de Allan, cada ficha tem fotos demonstrativas de referência visual, marcadas como ilustrativas e não pertencentes aos imóveis exibidos. Substituir dados e fotos pelos materiais reais autorizados antes da publicação. O fallback tipográfico continua disponível se uma foto for removida.
5. **Regiões de atuação** — confirmar a lista exata de bairros do Recife e praias/municípios do litoral sul de Pernambuco atendidos presencialmente.
6. **Identidade visual oficial e logotipo** — enviar cores, fontes e logotipo oficiais (se houver) para ajustar `src/index.css` e o cabeçalho.
7. **Endereço oficial da MLINX** — o link `Desenvolvido por MLINX` no rodapé está clicável e aponta provisoriamente para uma busca pública. Atualizar `credits.developerUrl` em `src/config/site.ts`.
8. **Correio eletrônico oficial, domínio e servidor** — se houver correio eletrônico de atendimento, domínio próprio ou servidor para salvar o catálogo e autenticar a área do corretor, atualizar `src/config/site.ts` e `src/pages/PrivacyPage.tsx`.

## Arquivos principais

- `src/config/site.ts` — fonte central de marca, contato, Instagram, WhatsApp, pendências e créditos.
- `src/lib/whatsapp.ts` — geração de endereços e mensagens do WhatsApp (geral, por assunto, por imóvel, formulário de contato e agendamento de visita).
- `src/lib/router.tsx` — navegação entre rotas e sincronização dos filtros na URL.
- `src/lib/format.ts` — formatação de valores, áreas, filtros, ordenação e imóveis semelhantes.
- `src/lib/media.ts` — fotos reais de regiões em WebP, retrato provisório do Allan, validação/compressão de imagens enviadas e validação de vídeos. Fichas demonstrativas usam fallback tipográfico, sem fotos genéricas.
- `DESIGN_SYSTEM.md` — tokens, tipografia, movimento, fotografia e itens que dependem de aprovação de Allan.
- `src/lib/storage.ts` — persistência local no navegador (com tratamento de erro e restauração dos exemplos).
- `src/components/AdminReviews.tsx` — cadastro, edição, busca, moderação e exclusão de avaliações reais autorizadas.
- `src/lib/auth.ts` — trava de acesso via hash configurado em variável de ambiente (sem senha padrão).
