/* Tema/nicho separado da combinacao de cores.
   Cada nicho tem 4-6+ paletas proprias (identidade do nicho, nunca a cor do banco).
   A UI oferece: paleta especifica, "Aleatoria dentro do nicho" e "Customizada".
   Cores/ornamentos sao desenhados no Canvas (render.js); nenhum ativo das refs e embutido. */
(function (global) {
  'use strict';

  var SANS = "'Arial Black', Arial, Helvetica, sans-serif";
  var SANS_BODY = "Arial, Helvetica, sans-serif";
  var SERIF = "Georgia, 'Times New Roman', serif";

  function pal(id, label, ornament, bg, bg2, accent, accentSoft, ink, sub, pillBg, pillText, bankText, opts) {
    opts = opts || {};
    return {
      id: id, label: label, ornament: ornament,
      bg: bg, bg2: bg2, accent: accent, accentSoft: accentSoft,
      ink: ink, sub: sub, card: '#FFFFFF',
      pillBg: pillBg, pillText: pillText,
      bankBg: opts.bankBg || '#FFFFFF', bankText: bankText,
      displayFont: opts.serif ? SERIF : SANS,
      serifTitle: !!opts.serif,
      headerDivider: !!opts.headerDivider
    };
  }

  function niche(id, label, tagline, palettes) {
    /* variants mantido como alias de palettes (compatibilidade). */
    return { id: id, label: label, tagline: tagline, palettes: palettes, variants: palettes };
  }

  var PRESETS = [
    niche('trancista', 'Trancista', 'Aponte a câmera e pague', [
      pal('terroso', 'Terroso dourado', 'folhas', '#FBF1DF', '#F3DFC2', '#B57E28', '#E9C98A', '#2A1806', '#8A5A2B', '#2A1806', '#FBF1DF', '#6B4A22', { bankBg: '#FFF8EC' }),
      pal('noite-ambar', 'Preto & âmbar', 'folhas', '#1B130B', '#2B1D0F', '#D9A441', '#8A6524', '#FBF1DF', '#E9C98A', '#D9A441', '#1B130B', '#E9C98A', { bankBg: '#2B1D0F' }),
      pal('nude', 'Nude elegante', 'folhas', '#FAF3EE', '#F1E0D2', '#A97C50', '#E3C9AD', '#38241A', '#8A6A52', '#38241A', '#FAF3EE', '#8A6A52', { serif: true }),
      pal('vinho-creme', 'Vinho & creme', 'folhas', '#FDF3E7', '#F1D7BE', '#8E3446', '#E85571', '#38131F', '#8A5A63', '#8E3446', '#FFF6E9', '#7A4A56'),
      pal('caramelo-cacau', 'Caramelo & cacau', 'folhas', '#FBF0E2', '#EAD2B4', '#9C5B23', '#C99A63', '#2E1B08', '#7A5A38', '#2E1B08', '#FBF0E2', '#7A5A38'),
      pal('oliva-areia', 'Oliva & areia', 'folhas', '#F7F4E8', '#E4DFC4', '#68763A', '#A9B57E', '#242B10', '#5F6B45', '#242B10', '#F7F4E8', '#5F6B45', { serif: true }),
      pal('cafe-canela', 'Café & canela', 'folhas', '#241610', '#38231A', '#D9A05B', '#8A6238', '#F8EDDD', '#D9B98A', '#D9A05B', '#241610', '#E9C98A', { bankBg: '#38231A' }),
    ]),
    niche('barbearia', 'Barbearia', 'Pague pelo serviço, sem troco', [
      pal('grafite', 'Grafite & vermelho', 'arcos', '#191B1E', '#26292E', '#C0392B', '#6E7B8B', '#F4F2ED', '#B9C0C9', '#C0392B', '#FFFFFF', '#D7DCE3', { bankBg: '#26292E' }),
      pal('classica', 'Clássica madeira', 'arcos', '#F5EFE6', '#E8D9C4', '#7A4A21', '#C09A68', '#2B1D10', '#7A5C3B', '#2B1D10', '#F5EFE6', '#7A5C3B', { serif: true }),
      pal('papel-editorial', 'Papel editorial (preto & branco)', 'papel', '#F7F3EC', '#ECE5D8', '#171717', '#9A958A', '#141414', '#5A564C', '#141414', '#F7F3EC', '#4A463E', { serif: true, bankBg: '#F7F3EC', headerDivider: true }),
      pal('marinho-aco', 'Marinho & aço', 'grade', '#EEF2F7', '#D8E2EE', '#1E4E79', '#7FA3C4', '#0E2236', '#3E658A', '#0E2236', '#FFFFFF', '#3E658A'),
      pal('garrafa-latao', 'Verde-garrafa & latão', 'arcos', '#101E18', '#1B2F24', '#C9A24B', '#3E6B52', '#F2EBD8', '#B9C4AE', '#C9A24B', '#101E18', '#D8C99A', { bankBg: '#1B2F24' }),
      pal('areia-couro', 'Areia & couro', 'arcos', '#F3E9D7', '#E6D3B8', '#8A5A33', '#B98A5E', '#2B1C0E', '#7A5C3B', '#2B1C0E', '#F3E9D7', '#7A5C3B', { serif: true }),
      pal('chumbo-mostarda', 'Chumbo & mostarda', 'arcos', '#23262B', '#32363D', '#E3B341', '#7A6E4A', '#F2EFE6', '#C9C2AE', '#E3B341', '#23262B', '#E3C97A', { bankBg: '#32363D' }),
    ]),
    niche('manicure', 'Manicure / Nail Designer', 'Beleza nas mãos, Pix na hora', [
      pal('rose', 'Rosé nude', 'brilhos', '#FFFBF8', '#FBE7EE', '#D97B9C', '#F4C3D4', '#3A1F2A', '#9A5F74', '#3A1F2A', '#FFF5F8', '#9A5F74', { serif: true }),
      pal('vinho-dourado', 'Vinho & dourado', 'folhas', '#2A1219', '#3D1B26', '#D9A441', '#9C5B74', '#FDEEF3', '#EFC3D2', '#D9A441', '#2A1219', '#EFC3D2', { bankBg: '#3D1B26' }),
      pal('bordeaux-coral', 'Bordô & rosa-coral', 'onda', '#FDF1E6', '#FBE3D3', '#A63A52', '#E85571', '#3A1620', '#8A5A63', '#862F44', '#FFF3E4', '#7A4A56'),
      pal('lilas-suave', 'Lilás suave', 'brilhos', '#F7F1FB', '#EBDFF6', '#8B6BB8', '#C3AEE0', '#2E1C47', '#6E5A8C', '#2E1C47', '#FFFFFF', '#6E5A8C', { serif: true }),
      pal('pessego-rose-gold', 'Pêssego & rosé gold', 'brilhos', '#FFF5EC', '#FBE3CE', '#C96F4A', '#EFB08C', '#3D2314', '#96604A', '#3D2314', '#FFF5EC', '#96604A'),
      pal('preto-rose', 'Preto & rosé', 'brilhos', '#1E1418', '#2C1B23', '#E8A0B4', '#8A5A6E', '#FDEEF2', '#D9B8C4', '#E8A0B4', '#1E1418', '#EFC3D2', { bankBg: '#2C1B23' }),
      pal('champagne-nude', 'Champagne & nude', 'brilhos', '#FBF3E7', '#F1E2C8', '#B08D57', '#D9BC8A', '#3A2A18', '#8A7350', '#3A2A18', '#FBF3E7', '#8A7350', { serif: true }),
    ]),
    niche('assistencia', 'Assistência Técnica / Celulares', 'Aprovou o serviço? Pague com Pix', [
      pal('tech', 'Azul tech', 'grade', '#F2F7FC', '#DCEBF8', '#1D7ED6', '#7FB8EC', '#0C2C4A', '#3E6E99', '#0C2C4A', '#FFFFFF', '#3E658A'),
      pal('grafite-tech', 'Grafite tech', 'grade', '#101820', '#1C2A38', '#2FB3D9', '#3E6E99', '#EFF7FC', '#A9C6D9', '#2FB3D9', '#101820', '#A9C6D9', { bankBg: '#1C2A38' }),
      pal('petroleo-profundo', 'Petróleo profundo', 'cantos', '#F2FBFA', '#D9ECEA', '#0B7A7A', '#5FB8B2', '#063636', '#2E6E6A', '#063636', '#FFFFFF', '#2E6E6A', { headerDivider: true }),
      pal('lima-tech', 'Limão tech (escuro)', 'grade', '#0F1A12', '#1D2B1E', '#7BD88F', '#3E7C4F', '#EFFBEF', '#B9D9BE', '#7BD88F', '#0F1A12', '#CDE8D2', { bankBg: '#1D2B1E' }),
      pal('laranja-suporte', 'Laranja suporte', 'grade', '#FFF6EE', '#FFE3CE', '#D95D0F', '#F5A25E', '#33200A', '#8A5A38', '#33200A', '#FFFFFF', '#8A5A38'),
      pal('violeta-tech', 'Violeta tech', 'grade', '#F2EFFC', '#E0D6F7', '#6C4BD8', '#A98FE8', '#241243', '#5B4A8C', '#241243', '#FFFFFF', '#5B4A8C'),
      pal('turquesa-grafite', 'Turquesa & grafite', 'grade', '#0E2426', '#17383B', '#35C4B5', '#2E7A72', '#EAFBF8', '#A9D9D2', '#35C4B5', '#0E2426', '#8FE0D2', { bankBg: '#17383B' }),
    ]),
    niche('moda', 'Moda / Loja', 'Sua compra, paga com Pix', [
      pal('atemporal', 'Preto & bege', 'cantos', '#FBF8F3', '#EFE6D8', '#1C1A17', '#C9B79C', '#1C1A17', '#7A715F', '#1C1A17', '#FBF8F3', '#7A715F', { serif: true }),
      pal('terracota', 'Terracota', 'onda', '#FDF3EC', '#F7DDC9', '#C25E33', '#EFA87E', '#3A2013', '#9A6A4E', '#3A2013', '#FDF3EC', '#9A6A4E'),
      pal('editorial-papel', 'Papel editorial (preto & branco)', 'papel', '#F7F3EC', '#ECE5D8', '#171717', '#9A958A', '#141414', '#5A564C', '#141414', '#F7F3EC', '#4A463E', { serif: true, bankBg: '#F7F3EC', headerDivider: true }),
      pal('bordeaux-creme', 'Bordô & creme', 'onda', '#FDF1E6', '#F3D9C0', '#8E3446', '#C97A8A', '#33141D', '#7A4A56', '#8E3446', '#FFF6E9', '#7A4A56', { serif: true }),
      pal('garrafa-costura', 'Verde-garrafa alta-costura', 'cantos', '#EEF2EC', '#DCE5DA', '#1F4D3A', '#6E9A82', '#122A20', '#4A6E5E', '#122A20', '#FFFFFF', '#4A6E5E', { serif: true }),
      pal('offwhite-dourado', 'Off-white & dourado fosco', 'cantos', '#FBF8F1', '#F0E6CF', '#A8842C', '#D3B978', '#2A2110', '#7A683E', '#2A2110', '#FBF8F1', '#7A683E', { serif: true, headerDivider: true }),
      pal('marfim-camel', 'Marfim & camel', 'cantos', '#FAF6EE', '#EFE3CE', '#A67C52', '#C9A876', '#2E2417', '#7A6650', '#2E2417', '#FAF6EE', '#7A6650', { serif: true }),
    ]),
    niche('presentes', 'Presentes / Artesanato', 'Feito com carinho, pago com Pix', [
      pal('coral', 'Coral festivo', 'pontos', '#FFFBF4', '#FFE9D6', '#E4653A', '#F5A25E', '#33200F', '#96684A', '#33200F', '#FFFBF4', '#96684A'),
      pal('sage', 'Verde sage', 'folhas', '#F6F8F0', '#E2EAD2', '#6B8F4E', '#AEC79A', '#22301A', '#63785A', '#22301A', '#F6F8F0', '#63785A', { serif: true }),
      pal('vinho-coral', 'Vinho & coral', 'pontos', '#FDF3EA', '#F8DEC8', '#B03A50', '#E8836B', '#38121E', '#8A5A4A', '#B03A50', '#FFF6EC', '#8A5A4A'),
      pal('mostarda-creme', 'Mostarda & creme', 'pontos', '#FBF3DC', '#F3E3B0', '#B07E10', '#DDAF3C', '#33260A', '#8A6E38', '#33260A', '#FFFFFF', '#8A6E38'),
      pal('ceu-coral', 'Céu & coral', 'pontos', '#EEF6FC', '#D8EBF8', '#2E7FB8', '#F28C6B', '#0E2C42', '#4A6E8C', '#0E2C42', '#FFFFFF', '#4A6E8C'),
      pal('rosa-kraft', 'Rosa antiga & kraft', 'folhas', '#FAF1E8', '#EDDAC8', '#B76E79', '#D3A6AC', '#3A2226', '#8A6258', '#3A2226', '#FFFFFF', '#8A6258', { serif: true }),
      pal('menta-coral', 'Menta & coral suave', 'pontos', '#EFF8F2', '#DCEFE0', '#3E9B7A', '#E8836B', '#17382B', '#5F7A68', '#17382B', '#EFF8F2', '#5F7A68'),
    ]),
    niche('alimentacao', 'Alimentação / Delivery', 'Pedido pronto, Pix confirmado', [
      pal('quentinho', 'Quentinho', 'onda', '#FFF8EF', '#FFE3C2', '#D94F26', '#F19A4B', '#361A08', '#96684A', '#361A08', '#FFF8EF', '#96684A'),
      pal('fresco', 'Fresco da casa', 'folhas', '#F4F9F1', '#DDEED6', '#3E7C3A', '#8FC07F', '#17300F', '#5F7C52', '#17300F', '#F4F9F1', '#5F7A52'),
      pal('bordeaux-creme', 'Bordô & creme', 'onda', '#FDF1E6', '#F5D9BC', '#8E3446', '#D96A4A', '#351119', '#7A4A3A', '#8E3446', '#FFF3E4', '#7A4A3A'),
      pal('oliva-tomate', 'Oliva & tomate', 'folhas', '#F7F3E2', '#E9DFBC', '#A63D2A', '#7A8B3D', '#33220F', '#6E5A38', '#A63D2A', '#FFF9EE', '#6E5A38'),
      pal('acafrao-verde', 'Açafrão & verde', 'onda', '#FBF5E4', '#F3E3B8', '#B07E10', '#3E7C3A', '#2E2410', '#6E5A30', '#2E2410', '#FBF5E4', '#6E5A30'),
      pal('chocolate-caramelo', 'Chocolate & caramelo', 'onda', '#FBF0E6', '#EDD8BE', '#7A4A21', '#C98A4B', '#2B1808', '#7A5A38', '#2B1808', '#FBF0E6', '#7A5A38'),
      pal('manjericao-tomate', 'Manjericão & tomate seco', 'folhas', '#F5F1E4', '#E8DFC4', '#7A3B2E', '#5F7A3A', '#2E1F14', '#6E5A38', '#7A3B2E', '#FFF6E8', '#6E5A38'),
    ]),
    niche('generico', 'Genérico Elegante', 'Pague com Pix em segundos', [
      pal('petroleo', 'Verde-petróleo', 'cantos', '#F4FAF9', '#D9ECE8', '#0E7A6D', '#63ADA4', '#0B3530', '#43766E', '#0B3530', '#F4FAF9', '#43766E'),
      pal('neutro', 'Neutro cinza', 'pontos', '#FAFAF8', '#EAEAE4', '#4A4A42', '#B9B9AC', '#23231F', '#74746A', '#23231F', '#FAFAF8', '#74746A'),
      pal('petroleo-profundo', 'Petróleo profundo', 'cantos', '#F2FBFA', '#D9ECEA', '#0B7A7A', '#5FB8B2', '#063636', '#2E6E6A', '#065F5F', '#FFFFFF', '#2E6E6A', { headerDivider: true }),
      pal('papel-editorial', 'Papel editorial (preto & branco)', 'papel', '#F7F3EC', '#ECE5D8', '#171717', '#9A958A', '#141414', '#5A564C', '#141414', '#F7F3EC', '#4A463E', { serif: true, bankBg: '#F7F3EC', headerDivider: true }),
      pal('azul-atlantico', 'Azul Atlântico', 'grade', '#EEF4FA', '#D8E8F5', '#1565A6', '#6FA8D8', '#0B2C47', '#3E658A', '#0B2C47', '#FFFFFF', '#3E658A'),
      pal('arena-terracota', 'Arena & terracota', 'onda', '#FBF3EC', '#F3DEC9', '#B85C38', '#E09A6E', '#33200F', '#8A6248', '#33200F', '#FFFFFF', '#8A6248'),
      pal('areia-petroleo', 'Areia & petróleo', 'onda', '#F7F3EA', '#E9EFE2', '#0E7A6D', '#B08D57', '#1E2A26', '#5F7268', '#1E2A26', '#F7F3EA', '#5F7268', { headerDivider: true })
    ]),
    niche('ambulante', 'Ambulante / Comércio de Rua', 'Na rua, no ponto certo: pague com Pix', [
      pal('feira-viva', 'Feira viva (laranja)', 'onda', '#FFF6E8', '#FFE3BE', '#E86A17', '#F5A25E', '#3A2008', '#8A5A28', '#3A2008', '#FFF3E0', '#8A5A28'),
      pal('verde-feira', 'Verde feira', 'folhas', '#F2F8EC', '#DCEED2', '#1E7A4C', '#7BD88F', '#12301E', '#4A7A5A', '#12301E', '#EFFBEF', '#4A7A5A'),
      pal('amarelo-barraca', 'Amarelo barraca', 'cantos', '#FFF8DC', '#F7E8AC', '#8A6D00', '#E3B341', '#33260A', '#8A6E1E', '#33260A', '#FFF8DC', '#8A6E1E', { headerDivider: true }),
      pal('noite-rua', 'Noite de rua (escuro)', 'onda', '#1C1408', '#2E2010', '#F5A25E', '#8A5A28', '#FFF3E0', '#EBC9A0', '#E86A17', '#1C1408', '#EBC9A0', { bankBg: '#2E2010' }),
      pal('vermelho-feira', 'Vermelho feira', 'pontos', '#FDF0EC', '#F8D9D2', '#B03A2E', '#E8836B', '#3A1410', '#8A5A50', '#B03A2E', '#FFFFFF', '#8A5A50'),
      pal('ceu-ambulante', 'Céu & barraca', 'cantos', '#EEF6FC', '#D8EBF8', '#1565A6', '#F5A25E', '#0B2C47', '#4A7A9C', '#0B2C47', '#FFFFFF', '#4A7A9C', { headerDivider: true }),
      pal('turquesa-feira', 'Turquesa feira', 'cantos', '#EAFBF8', '#D2F0EA', '#0E7A6D', '#E86A17', '#063636', '#3E7A72', '#063636', '#EAFBF8', '#3E7A72', { headerDivider: true }),
    ]),
    niche('motoboy', 'Motoboy / Entregas', 'Entregou? Receba na hora pelo Pix', [
      pal('entrega-vermelha', 'Entrega vermelha', 'grade', '#FFF4EC', '#FFE0CC', '#D92B1F', '#F28C6B', '#33100A', '#8A5548', '#33100A', '#FFF0E6', '#8A5548'),
      pal('marinho-asfalto', 'Marinho & asfalto', 'grade', '#EEF2F7', '#D3DEEB', '#1D3557', '#E86A17', '#0E1E33', '#3E5A7A', '#0E1E33', '#FFFFFF', '#3E5A7A'),
      pal('escuro-ambar', 'Escuro & âmbar', 'grade', '#14161A', '#22262E', '#F2A007', '#8A6E28', '#F8F3E6', '#D9C9A0', '#F2A007', '#14161A', '#EBCB8A', { bankBg: '#22262E' }),
      pal('cinza-urbano', 'Cinza urbano', 'grade', '#F4F4F2', '#E4E4DE', '#4A4A42', '#D92B1F', '#1E1E1A', '#6E6E64', '#1E1E1A', '#F4F4F2', '#6E6E64', { headerDivider: true }),
      pal('verde-sinal', 'Verde sinal', 'pontos', '#EFF8F1', '#D8EFDE', '#1E7A4C', '#D92B1F', '#0E2C1C', '#4A7A5E', '#0E2C1C', '#EFFBEF', '#4A7A5E'),
      pal('laranja-expressa', 'Laranja expressa', 'onda', '#FFF6EE', '#FFE3CC', '#E86A17', '#1D3557', '#33200A', '#8A6544', '#33200A', '#FFF6EE', '#8A6544'),
      pal('preto-velocidade', 'Preto velocidade', 'grade', '#101418', '#1E242E', '#FF5A3C', '#F2A007', '#FFF3EE', '#F2B8A6', '#FF5A3C', '#101418', '#FFB59D', { bankBg: '#1E242E' }),
    ]),
    niche('farmacia', 'Farmácia / Drogaria', 'Saúde em dia, pagamento em segundos', [
      pal('verde-cruz', 'Verde cruz', 'cantos', '#EFFAF2', '#D8F0E0', '#0E7A4C', '#5FBF8A', '#0B3524', '#3E7A5E', '#0B3524', '#EFFAF2', '#3E7A5E', { headerDivider: true }),
      pal('azul-drogaria', 'Azul drogaria', 'grade', '#EEF6FC', '#D8EBF8', '#1565A6', '#35C4B5', '#0B2C47', '#4A7A9C', '#0B2C47', '#FFFFFF', '#4A7A9C'),
      pal('branco-mint', 'Branco menta', 'cantos', '#F7FCF9', '#E0F2E8', '#1E9E7A', '#5FBF8A', '#12382C', '#5A8A74', '#12382C', '#F7FCF9', '#5A8A74'),
      pal('escuro-teal', 'Escuro teal', 'grade', '#0B2422', '#143734', '#35C4B5', '#0E7A4C', '#EAFBF8', '#A9D9D2', '#35C4B5', '#0B2422', '#8FE0D2', { bankBg: '#143734' }),
      pal('lavanda-cuidado', 'Lavanda cuidado', 'brilhos', '#F4F1FC', '#E4DAF7', '#6C4BD8', '#35C4B5', '#241243', '#5B4A8C', '#241243', '#FFFFFF', '#5B4A8C', { serif: true }),
      pal('menta-coral', 'Menta & coral', 'onda', '#FFF6F0', '#FFE3D6', '#0E7A6D', '#F28C6B', '#17382F', '#5F7A72', '#17382F', '#FFF6F0', '#5F7A72'),
      pal('rosa-cuidado', 'Rosa cuidado', 'brilhos', '#FFF5F7', '#FBE0E8', '#C2517A', '#35C4B5', '#3A1626', '#96617A', '#3A1626', '#FFF5F7', '#96617A', { serif: true }),
    ]),
    niche('mercadinho', 'Mercadinho / Mercearia', 'Tudo fresquinho, Pix rapidinho', [
      pal('fresquinho', 'Fresquinho', 'folhas', '#F4F9F0', '#DDEED2', '#2E7D32', '#E3B341', '#17300F', '#5F7A52', '#17300F', '#F4F9F1', '#5F7A52'),
      pal('amarelo-oferta', 'Amarelo oferta', 'cantos', '#FFFBDD', '#F7EBC0', '#8A6D00', '#E86A17', '#332A08', '#7A5E34', '#332A08', '#FFFBDD', '#7A5E34', { headerDivider: true }),
      pal('laranja-mercado', 'Laranja mercado', 'onda', '#FFF6EE', '#FFE3CC', '#D95D0F', '#2E7D32', '#33200A', '#8A6544', '#33200A', '#FFF6EE', '#8A6544'),
      pal('verde-escuro-mercado', 'Verde escuro', 'folhas', '#14231A', '#213828', '#7BD88F', '#E3B341', '#EFFBEF', '#B9D9BE', '#7BD88F', '#14231A', '#CDE8D2', { bankBg: '#213828' }),
      pal('azul-gelo-mercado', 'Azul gelo', 'cantos', '#EEF6FC', '#D8EBF8', '#1565A6', '#E3B341', '#0E2C42', '#4A7A9C', '#0E2C42', '#FFFFFF', '#4A7A9C'),
      pal('vermelho-oferta', 'Vermelho oferta', 'pontos', '#FDF0EC', '#F8DCD2', '#B03A2E', '#F5A25E', '#381511', '#8A5A50', '#381511', '#FDF0EC', '#8A5A50'),
      pal('marrom-mercado', 'Marrom mercado', 'folhas', '#FBF3E6', '#EFDCC0', '#7A4A21', '#2E7D32', '#2B1A08', '#7A5C3B', '#2B1A08', '#FBF3E6', '#7A5C3B', { serif: true }),
    ]),
    niche('salao', 'Salão / Cabeleireiro', 'Saiu linda(o), pagou com Pix', [
      pal('preto-dourado', 'Preto & dourado', 'brilhos', '#191919', '#2B2B2B', '#D9A441', '#8A7A5A', '#F8F1E2', '#D9C9A0', '#D9A441', '#191919', '#EBCB8A', { serif: true, bankBg: '#2B2B2B' }),
      pal('marfim-dourado', 'Marfim & dourado', 'brilhos', '#FBF8F1', '#F0E6CF', '#A8842C', '#E8836B', '#2A2110', '#7A683E', '#2A2110', '#FBF8F1', '#7A683E', { serif: true, headerDivider: true }),
      pal('lilas-seducao', 'Lilás sedução', 'brilhos', '#F7F1FB', '#EBDFF6', '#8B6BB8', '#D97B9C', '#2E1C47', '#6E5A8C', '#2E1C47', '#FFFFFF', '#6E5A8C', { serif: true }),
      pal('vinho-salao', 'Vinho & rosé', 'folhas', '#2A1219', '#3D1B26', '#E8A0B4', '#D9A441', '#FDEEF3', '#EFC3D2', '#E8A0B4', '#2A1219', '#EFC3D2', { bankBg: '#3D1B26' }),
      pal('coral-chic', 'Coral chic', 'brilhos', '#FFF5EF', '#FFE0D6', '#D96A4A', '#8B6BB8', '#3A1E14', '#96604A', '#3A1E14', '#FFF5EF', '#96604A'),
      pal('petroleo-salao', 'Petróleo & dourado', 'cantos', '#EEF4F4', '#D8EBEB', '#0E6E6A', '#D9A441', '#0B2C2A', '#4A7A72', '#0B2C2A', '#EEF4F4', '#4A7A72'),
      pal('verde-salao', 'Verde salão', 'folhas', '#F0F7F0', '#DCEEDF', '#3E7C5A', '#D9A441', '#17301F', '#5F7A68', '#17301F', '#F0F7F0', '#5F7A68'),
    ]),
    niche('acougue', 'Açougue / Conveniência', 'Corte certo, Pix na hora', [
      pal('corte-vermelho', 'Corte vermelho', 'onda', '#FDF1EC', '#F5D9D2', '#9C2B23', '#C98A4B', '#33110D', '#8A5548', '#33110D', '#FDF1EC', '#8A5548'),
      pal('marrom-couro', 'Marrom couro', 'folhas', '#F7EFE6', '#EADBC8', '#5D4037', '#C25E33', '#2B1A12', '#7A5C48', '#2B1A12', '#F7EFE6', '#7A5C48', { serif: true }),
      pal('escuro-churras', 'Escuro churras', 'onda', '#1E1210', '#33201C', '#E8703A', '#A63D2A', '#FDF0E6', '#EBC9B0', '#E8703A', '#1E1210', '#F0B98A', { bankBg: '#33201C' }),
      pal('terracota-vitrine', 'Terracota vitrine', 'cantos', '#FBF3EC', '#F3DEC9', '#B85C38', '#5D4037', '#33200F', '#8A6248', '#33200F', '#FBF3EC', '#8A6248'),
      pal('temperos-verdes', 'Temperos verdes', 'folhas', '#F4F8EE', '#E2EFD4', '#5F7A2E', '#9C2B23', '#22300F', '#66784A', '#22300F', '#F4F8EE', '#66784A'),
      pal('grafite-faca', 'Grafite faca', 'grade', '#F2F2F0', '#DEDEDA', '#333330', '#9C2B23', '#1E1E1A', '#66665E', '#1E1E1A', '#F2F2F0', '#66665E', { headerDivider: true }),
      pal('dourado-corte', 'Dourado corte', 'onda', '#FBF3E0', '#F1E2BC', '#9C6B1E', '#9C2B23', '#33250A', '#8A6E38', '#33250A', '#FBF3E0', '#8A6E38', { headerDivider: true }),
    ])
  ];

  function findNiche(id) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return PRESETS[i];
    return PRESETS[PRESETS.length - 1];
  }

  function findPalette(nicheId, paletteId) {
    var nicheObj = findNiche(nicheId);
    for (var i = 0; i < nicheObj.palettes.length; i++) {
      if (nicheObj.palettes[i].id === paletteId) return nicheObj.palettes[i];
    }
    return nicheObj.palettes[0];
  }
  /* Compatibilidade com o nome anterior. */
  var findVariant = findPalette;

  function parseHex(hex) {
    var h = String(hex || '#000000').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function toHex(rgb) {
    function p(v) { return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'); }
    return '#' + p(rgb[0]) + p(rgb[1]) + p(rgb[2]);
  }
  function mixColor(hexA, hexB, amt) {
    var a = parseHex(hexA), b = parseHex(hexB), t = Math.max(0, Math.min(1, amt));
    return toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  function luminance(hex) {
    var c = parseHex(hex).map(function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function readableOn(hex) {
    return (luminance(hex) + 0.05) / 0.05 > 1.05 / (luminance(hex) + 0.05) ? '#161616' : '#FFFFFF';
  }

  /* Customizada: cores do usuario sobre a base visual (ornamento/fonte) do nicho. */
  function buildCustomTheme(nicheId, colors) {
    var base = findNiche(nicheId).palettes[0];
    var bg = colors.bg || base.bg;
    var accent = colors.accent || base.accent;
    var ink = colors.ink || base.ink;
    var pillBg = colors.pillBg || base.pillBg;
    return {
      id: 'customizada', label: 'Customizada', ornament: base.ornament,
      bg: bg, bg2: colors.bg2 || mixColor(bg, '#FFFFFF', 0.55),
      accent: accent, accentSoft: mixColor(accent, '#FFFFFF', 0.42),
      ink: ink, sub: mixColor(ink, accent, 0.32), card: '#FFFFFF',
      pillBg: pillBg, pillText: readableOn(pillBg),
      bankBg: bg, bankText: mixColor(ink, bg, 0.18),
      displayFont: base.displayFont, serifTitle: base.serifTitle,
      headerDivider: base.headerDivider
    };
  }

  /* Variante colorida do pack por luminancia do fundo do tema:
     fundo claro -> 'principal'; fundo escuro -> 'alternativa' (cores claras). */
  function packVariantForTheme(theme) {
    return luminance(theme.bg) < 0.18 ? 'alternativa' : 'principal';
  }

  global.PRESETS = {
    list: PRESETS,
    findNiche: findNiche,
    findPalette: findPalette,
    findVariant: findVariant,
    buildCustomTheme: buildCustomTheme,
    packVariantForTheme: packVariantForTheme,
    mixColor: mixColor,
    luminance: luminance,
    fonts: { sans: SANS, body: SANS_BODY, serif: SERIF }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.PRESETS;
})(typeof window !== 'undefined' ? window : globalThis);
