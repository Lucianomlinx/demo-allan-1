# Allan Sales | Sistema Visual

Direcao baseada no dossie enviado para o perfil @allansales.ne (17/12/2026). Os tons das artes sao aproximados, nao um manual oficial da marca.

## Conceito

Especialista premium com rosto: tema claro, marfim quente, vinho de autoridade, dourado apenas em detalhes e fotografia real de contexto. O verde pertence somente aos botoes de WhatsApp. Regra visual: 60% fundos claros, 30% vinho/tinta e 10% dourado.

## Tokens

| Token CSS | Cor | Uso |
| --- | --- | --- |
| `--background` | `#FAF7F2` | Fundo geral |
| `--surface` | `#FFFFFF` | Formulario e superficie |
| `--surface-elevated` | `#F3EDE3` | Faixa alternativa |
| `--primary` | `#5E1220` | Titulos, botoes primarios |
| `--primary-hover` | `#4A0E19` | Acao hover |
| `--accent` | `#C9A227` | Filete e detalhe sobre escuro |
| `--accent-ink` | `#8A6D1F` | Etiquetas legiveis sobre claro |
| `--text-primary` | `#1C1917` | Texto principal |
| `--text-muted` | `#5F5750` | Texto secundario |
| `--border` | `#E7DDD0` | Divisorias |
| `--cta-action` | `#0E7A3E` | Exclusivo para WhatsApp |
| `--cta-action-hover` | `#0B6534` | WhatsApp hover |
| `--dark` | `#171012` | Sobre foto e rodape |
| `--text-on-dark-muted` | `#D8CFC2` | Texto sobre escuro |

Todos os tokens e aliases compativeis com a aplicacao anterior estao em `src/index.css`. Nao usar `--accent` como texto pequeno em fundo claro; usar `--accent-ink`.

## Tipografia e forma

- Fraunces 500/600 para H1, H2 e numeros de autoridade; Inter 400 a 700 para corpo, H3 e interface. Arquivos WOFF2 locais em `src/assets/fonts/`.
- H1: 2.25rem a 3.75rem; H2: 1.75rem a 2.5rem; H3: Inter semibold. Precos e metragens usam numerais tabulares.
- Cards: raio 1.25rem; imagem interna: 1rem; botoes: raio total; campos: raio .75rem.
- Sombras: apenas `--shadow-card` e `--shadow-card-hover`. Icones: Lucide, traco 1.75.
- Movimento: 180-260ms em controles, revelacao breve de 12px uma vez e respeito a movimento reduzido. Sem animacao infinita ou paralaxe pesada.

## Fotografias e conteudo

- Hero usa foto real da orla do Recife. `src/assets/img/allan-perfil.webp` e retrato circular provisoriamente usado na secao Sobre e nos pontos de contato; confirmar com Allan versao maior.
- Os imoveis iniciais sao fichas de demonstracao. A pedido de Allan, mostram fotos ilustrativas de referencia visual, com selo "Foto ilustrativa" e aviso claro de que nao pertencem ao imovel. Sem imagem, o fallback e tipografico. Imagens reais enviadas no painel devem ter autorizacao de uso.
- Nenhum logotipo da Moura Dubeux e usado como marca de Allan. A especialidade e mencionada apenas em texto com aviso de atuacao independente.
- Avaliacoes nao sao inventadas: o painel comeca vazio e exige confirmacao de autenticidade e autorizacao para publicar.
- O numero de vendas informado no perfil permanece marcado para confirmacao antes da publicacao definitiva. CRECI nao confirmado nunca e apresentado como credencial real.

## Responsividade

- 320 a 1279px: navegacao em gaveta com rolagem propria; barra de WhatsApp fixa, exceto enquanto um campo de formulario esta em foco para nao encobrir o teclado. O rodape reserva espaco para a barra.
- A partir de 1280px: navegacao horizontal e WhatsApp no cabecalho. O detalhe do imovel so divide galeria e formulario em colunas a partir deste ponto; abaixo dele, cada coluna ocupa toda a largura.
- Busca rapida e catalogo redistribuem filtros para uma ou duas colunas em telas menores. Campos usam fonte minima de 16px para evitar zoom automatico em celulares. Galeria, formularios e controles usam alvos de toque de aproximadamente 44px.
- Movimento reduzido e respeitado. Verificar telas em 320, 390, 768, 1024, 1280 e 1440px sempre que o cabecalho ou os formularios forem alterados.

## Pontos de aprovacao

Confirmar com Allan: paleta e assinatura tipografica definitivas; retrato de alta resolucao; empreendimentos, fotos, valores e disponibilidade reais; regioes atendidas; CRECI; frase de vendas da bio; e endereco oficial da MLINX.