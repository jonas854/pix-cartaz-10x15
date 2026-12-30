# pix-cartaz-10x15

Gerador estático (HTML, CSS e JavaScript puros, sem backend) de cartaz Pix
**10 cm × 15 cm**, exportado em PNG **1181×1772 px (300 DPI)**, pronto para
imprimir e para publicar no GitHub Pages.

**Site publicado:** https://jonas854.github.io/pix-cartaz-10x15/
Repositório: https://github.com/jonas854/pix-cartaz-10x15

Tudo fica dentro desta pasta (`./`). Nenhum arquivo do projeto é gravado
fora dela.

## Como usar

1. Abra `./index.html` no navegador (ou a página publicada, veja abaixo).
2. Escolha o **tipo de chave** e digite o valor — há máscara visual e
   validação (CPF/CNPJ com dígito verificador, telefone com DDD, e-mail
   e chave aleatória UUID são normalizados para o padrão Pix).
3. Informe **nome do titular / da loja** e o **banco** (obrigatórios).
   O banco aparece no cartaz como selo discreto em texto, sem a cor da marca.
4. Escolha o **tema/nicho** e, separado, a **combinação de cores**: uma das
   7 paletas do nicho, **Aleatória dentro do nicho** (com botão para trocar a
   sorteada) ou **Customizada** (seletores de cor para fundo, degradê,
   destaque, texto e fundo da chave). Depois escolha o **modelo do QR Code**.
   Cidade começa em `TEODORO SAMPAIO`; valor fixo é opcional (vazio = Pix aberto).
5. QR Code, em um de dois modos:
   - **BRCode (padrão):** o QR real é gerado no navegador a partir do
     payload Pix (BRCode/EMV) com CRC16-CCITT válido.
   - **Upload:** envie um PNG puro de QR Code; ele é encaixado sobre fundo
     branco com quiet zone no centro do cartaz.
6. Use **Copiar Pix Copia e Cola** (o código fica fora da imagem, só na
   interface) e **Baixar PNG 1181×1772** para imprimir em 10×15 cm.

Privacidade: chaves e dados ficam somente na memória da aba, durante a
sessão. Nada é salvo no navegador por padrão; o botão **Limpar tudo desta
sessão** apaga o estado. Não há envio para servidores.

## Estrutura

```
./index.html        interface (formulário + prévia)
./styles.css        estilos do painel e da prévia
./js/pix-emv.js     payload EMV/BRCode Pix + CRC16-CCITT + validações/máscaras
./js/presets.js     14 nichos × 7 paletas cada (98 no total)
./js/render.js      desenho do cartaz em <canvas>, modelos de QR e exportação PNG
./js/layouts-base.js  catálogo de painéis/molduras (12)
./js/qr-frames.js     catálogo de estilos de QR (17)
./js/header-styles.js catálogo de cabeçalhos/títulos (6) e posições do pack
./js/catalog-builder.js  50 variações nomeadas por nicho (paramétrico/seed)
./js/catalog-seeds.js  fallback embutido das sementes do catálogo
./data/niches/*.json   sementes por nicho (palavras, cores do pack, glifo)
./js/app.js         estado em memória, validação, packs, catálogo, upload e download
./vendor/           qrcode-generator (MIT, Kazuhiko Arase, via cdnjs 1.4.4)
./assets/refs/      modelos antigos de referência (LOCAL, ignorado no Git — ver abaixo)
./assets/niche-packs/  PNGs coloridos locais por nicho + manifest.json/manifest.js
./.github/workflows/pages.yml  deploy automático no GitHub Pages a cada push em main
```

A biblioteca de QR é local (`vendor/`) para a exportação funcionar sem
CORS ao abrir o arquivo ou no GitHub Pages, e sem depender de rede.

## O que as referências ensinaram (`./assets/refs/`)

Analisadas as 8 imagens (todas 1181×1772). A segunda leva trouxe: petróleo
profundo sobre branco com card de borda grossa bem arredondada, filete com
losango sob o título e onda dupla; editorial papel/preto&branco com cantos
pretos sem card; e bordô/creme com “PIX” bolha rosa-coral contornado e
pílulas largas no rodapé — paletas e ornamentos incorporados como
**Papel editorial**, **Petróleo profundo** e **Bordô & creme/coral**.

**Manter**
- “PAGUE COM PIX” grande no topo e QR centralizado ocupando ~55–60% da largura.
- Cartão branco com moldura/cantos em volta do QR e chave Pix legível embaixo,
  seguida de titular e banco.
- Decoração e faixas de cor nas bordas (ondas, pontos, cantos, ramos),
  sem invadir a área do QR.

**Evitar**
- QR circular ou texto dentro da área do QR (placeholder das refs).
- QR sobre fundo colorido sem quiet zone branca (risco de não leitura).
- Contraste baixo entre chave e fundo, e a cor do banco dominando o nicho —
  o selo do banco aqui é neutro e discreto.
- Elementos decorativos encostando no QR (na ref mais colorida eles quase
  tocam a moldura).

Por isso o layout usa margem de segurança de ~64 px, quiet zone branca
explícita (4 módulos) ao redor dos módulos reais e decoração só nas bordas.
Nenhum ativo protegido das refs é embutido: molduras e ornamentos são
desenhos próprios em Canvas.

## Presets e modelos de QR

- **14 nichos, 98 paletas no total (7 por nicho):** Trancista, Barbearia, Manicure,
  Assistência Técnica, Moda, Presentes, Alimentação, Genérico Elegante e
  os novos **Ambulante/Comércio de Rua, Motoboy/Entregas, Farmácia/Drogaria,
  Mercadinho/Mercearia, Salão/Cabeleireiro e Açougue/Conveniência** —
  sempre na identidade do nicho; o banco segue selo discreto e neutro.
  Tema/nicho e combinação de cores são escolhas separadas na interface,
  com **Aleatória dentro do nicho** e **Customizada** (cores suas,
  ornamento do tema). O botão **Sortear composição** combina nicho +
  paleta + painel + cabeçalho + posições do pack + modelo de QR de uma vez.
- **6 cabeçalhos/títulos** (independentes do painel e do QR): Clássico
  Alinhado, Faixa/Banner Superior, Selo/Badge Central, Lateral/Assimétrico,
  Minimalista Tipográfico e Editorial/Duas Linhas. O ícone do Pix e o texto
  “PAGUE COM” têm espaçamento medido em Canvas, sem sobreposição.
- **Posições do pack decorativo:** Nenhum, Só cantos, Só divisória ou
  Completo. Assim cantoneira, selo, faixas e divisória deixam de ficar
  amarrados no mesmo modelo; cabeçalhos Minimalista e Editorial escondem
  enfeites que competiriam com o título. O selo “PIX • 10×15” do painel
  Poster/Tag fica na margem segura do topo, acima dos ícones da borda.
- **12 painéis/molduras do cartaz** (independentes do QR): Editorial
  Clássico, Faixa Superior Forte, Borda Dupla Dourada, Cartão Duplo/Dividido,
  Selo Lateral, Moldura Minimalista, Bloco Assinatura, Cantoneira Geométrica,
  Topo em Arco/Onda, Moldura Poster/Tag (+ Clássico e Editorial com Borda).
- **17 modelos de apresentação do QR:** Clássico com Margem; Cantos
  Arredondados + Selo; Moldura Dupla/Editorial; Card Flutuante com Sombra;
  Faixa Lateral/Assinatura; Borda Fina; Faixa Assimétrica; Editorial Suave;
  Card com Selo no Canto; Cantos Marcados; Card Branco Limpo; Borda Dupla;
  Badge no Topo; Moldura Suave; **Cantos Finos; Selo Redondo no Rodapé;
  Faixa Inferior Assinatura**. A moldura nunca invade a quiet
  zone, os módulos continuam pretos e quadrados, e o upload é encaixado
  sem distorcer a proporção (validado: mesmos módulos em todos os modelos
  e QR decodificado).
- **Catálogo paramétrico**: cada nicho tem **50 variações nomeadas**
  (paleta × painel × QR × pack, determinísticas por seed, em
  `js/catalog-builder.js` + `data/niches/*.json`), com busca/filtro na UI
  e o botão **Sortear composição** sorteando do catálogo.
- **Packs decorativos coloridos** (`./assets/niche-packs/<nicho>/`, 200 PNGs
  no total — 12 por nicho e 16 nos 8 prioritários, com os tipos extras
  faixa-topo/cantoinf; motivo, cantoneira, divisória, selo, faixa e detalhe em 2
  variantes de cor: **principal** para fundos claros e **alternativa**
  para fundos escuros; gerados por código e registrados em
  `manifest.json` com `variante`, `cores`, `fundoRecomendado` e posição
  (`topo`, `canto`, `faixa`, `rodape`)). O `render.js` lê o manifest
  (`loadPackManifest`, com fallback embutido em `manifest.js` quando o
  `fetch` falha em `file://`), pré-carrega os PNGs do nicho/variante do
  tema e os desenha como camada principal fora da área do QR. O desenho
  procedural em Canvas fica só como fallback (pack ausente ou toggle
  “Usar pack decorativo do nicho” desmarcado). Na exportação, se a origem
  bloquear a camada (ex.: `file://` restrito), o PNG é refeito sem o pack.

## Publicar no GitHub Pages

Site: https://jonas854.github.io/pix-cartaz-10x15/

**Caminho automático (já configurado):** o workflow
`./.github/workflows/pages.yml` publica a raiz do repo a cada push na
branch `main`. Se for a primeira ativação, confira em
**Settings → Pages → Source: GitHub Actions** (o workflow tenta ativar o
Pages com `enablement: true`; se o repositório exigir permissão manual,
ative la e rode o workflow de novo em **Actions**).

**Alternativa manual:** em **Settings → Pages → Deploy from a branch**,
escolha a branch `main` e a pasta `/ (root)` e salve.

Checklist rápido pós-deploy:

- [ ] A pagina abre sem erro de console e a previa aparece em 1181x1772.
- [ ] Nicho **Trancista** mostra o pack colorido (`assets/niche-packs/trancista/`).
- [ ] Os 6 cabeçalhos e as 4 posições do pack aparecem nos seletores e no **Sortear composição**.
- [ ] QR Code gerado e escaneável (abre o Pix do titular no app do banco).
- [ ] Nenhum código bruto (`000201...`) impresso dentro da arte do cartaz.

> Nota de privacidade: `./assets/refs/` (artes originais de referência,
> que podem conter nomes/telefones de templates) está no `.gitignore` e
> **não** entra no commit público — fica apenas local. Os PNGs publicados
> sao os packs gerados por codigo em `./assets/niche-packs/`. PNGs de
> teste com dados reais também são ignorados (`*.local.png`, `tmp/`).

## Teste de aceite (manual)

1. Nicho **Trancista**, variação **Terroso dourado** (tons terrosos/dourado,
   nunca roxo de banco), banco `Nubank`, tipo **CPF** com CPF válido de teste,
   nome preenchido.
2. Confira: prévia 1181×1772, selo “BANCO • NUBANK” discreto, e nenhum texto
   de código bruto dentro da arte.
3. Baixe o PNG, escaneie o QR com o app do banco (deve abrir o Pix para o
   titular) e confira o tamanho da imagem (1181×1772).

Teste rápido no navegador: abra `./index.html`, troque o tema/nicho e veja
os PNGs coloridos do pack entrarem na prévia; em seguida passe pelos
modelos de QR (Borda Fina, Faixa Assimétrica, Editorial Suave, Selo no
Canto) conferindo que o QR segue centralizado sobre fundo branco.
Ao abrir via `file://`, o `fetch` do `manifest.json` pode ser bloqueado
(Chrome): nesse caso o site usa automaticamente o fallback embutido
`./assets/niche-packs/manifest.js` e os PNGs locais. Para testar o caminho
via servidor, rode na pasta do projeto:
`python3 -m http.server 8000` e acesse `http://localhost:8000/`.
