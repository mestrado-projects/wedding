# Convite: onde encontrar cada coisa

Levantamento de 22/12/2026. Os originais ficam no OneDrive, fora do repo (são pesados: há PNG de 24422x18003).
Exportar versões web (WebP/AVIF/SVG) para `public/convite/`; nunca commitar os originais.

- `DESIGN` = `E:\OneDrive\Wedding\design\Yara & Gustavo-20260904T215643Z-1-001\Yara & Gustavo`
- `CONVITE` = `E:\OneDrive\Wedding\convite\Convite`
- No WSL, `E:\` é `/mnt/e/`.

## Fonte da verdade do conteúdo: `CONVITE\IMPRESSAO`

É o que vai para a gráfica, então o site deve dizer o mesmo. As páginas estão giradas 90° na folha.

| Arquivo | Conteúdo |
|---|---|
| `Convite (180).png` | Convite principal |
| `Weekend details + Presenca (140).png` | Programação dos 3 dias; cartão de presença com QR |
| `Mini guia da mala + Dress code (140).png` | O que levar; traje e cores a evitar |
| `Pontos turisticos (couche).png` | "Um pedacinho do Rio Grande do Norte" |
| `VERSO BEGE...png`, `VERSO VERMELHO...png` | Estampa toile do verso |

Editável: `CONVITE\Convite_final - pontos turisticos fundo bege.psd` (mais recente, 20/12/2026).

### Textos

- **Convite:** "O amor nos trouxe até aqui." / Yara e Gustavo / "têm a alegria de convidar para a celebração do seu casamento" / 29 de maio de 2027, sábado, às 15h00 / Cerimônia: Igreja Faheína / Recepção: Colmeia Chalés
- **Sábado 29:** 15h cerimônia na Igreja Faheína; 17h recepção no hotel Colmeia Chalés
- **Domingo 30:** 08h café da manhã; 12h churrasco com música; 19h vinho, petisco e jogos
- **Segunda 31:** 08h café da manhã; checkout até 12h
- **Mala:** "Natal em maio costuma ter dias quentes e noites com vento de praia." Roupas leves e de banho; protetor solar e óculos de sol; sandálias confortáveis; um casaquinho leve para a noite
- **Dress code:** esporte fino, produção elegante e confortável para a noite. Mulheres evitem branco, vinho/vermelho e preto; homens evitem bege e preto
- **Presença:** "A sua presença é o nosso presente!" Confirmar até **07/03/2027** em `https://convite.yaraegustavo.online/`
- **RN:** Maior Cajueiro do Mundo, passeio de buggy, ginga com tapioca, Pipa, sabores do litoral, lagoas (Arituba), Baía dos Golfinhos, Praia do Cotovelo, Morro do Careca
- **Endereço da igreja** (só na versão antiga, `DESIGN\WEEKEND DETAILS`): Estr. p/ Pium, 6 - Pium, Parnamirim. Confirmar antes de usar.

### Conferir antes de imprimir

- [x] `Weekend details`: "Sabádo" corrigido para "Sábado" (22/12/2026)
- [x] `Weekend details`: "Chales" corrigido para "Chalés" (22/12/2026). Originais em `CONVITE\backup`, "ANTES de corrigir textos"
- [ ] `Convite (180).png`: a cedilha de "Recepção" encosta no "C" de "Chalés"
- [ ] O QR decodifica corretamente para a URL acima, mas em 22/12/2026 o subdomínio ainda não existe no DNS

## Arte para o site: `DESIGN`

| Pasta | Uso no site |
|---|---|
| `MONOGRAMA\PDF`, `MONOGRAMA\PNG` | Lacre, loader, favicon. Converter do PDF para SVG |
| `ESTAMPA\VINHO-VERMELHO`, `ESTAMPA\BEGE` | Toile (igreja, dragões, caju, dálias). Forro do envelope e fundos. O PNG é enorme; partir do PDF |
| `SAVE THE DATE` | Moldura ornamental recortada e verso vinho |
| `CONVITE PRINCIPAL` | Convite limpo em PDF; referências de renda |
| `WEEKEND DETAILS`, `WEEKEND DETAILS _ COMPLETO` | Aquarelas da igreja, hotel, café, violão, vinho, avião |
| `DRESS CODE`, `MINI GUIA DA MALA` | Ilustrações das roupas e itens |
| `DICAS DE NATAL` | Pontos turísticos; usar `PONTOS TURISTICOS [RGB].jpg` |
| `AQUARELA DO PEDIDO...`, `AQUARELA A5 - DRAGÕES` | Pedido de casamento; ilha com os dois dragões |
| `AQUARELA GATINHOS` | Os dois gatos |
| `PRESENÇA _ CONVITE` | Cartão de presença |
| `MADRINHAS`, `PADRINHOS`, `DAMAS DE HONRA` | Fora do site geral |

Arquivos "CMYK" mudam de cor na tela; preferir RGB quando houver.

Outras fontes:
- `CONVITE\IDEIAS DIVISAO`: estudos A a O da pilha de cartões. N (silhuetas) e O (dois dragões ligados por linha tracejada) servem de base para a animação.
- `E:\OneDrive\Wedding\inspiracoes\fotos-colmeia`: fotos do local (piscina, lago, gazebo, mesas).
- `E:\OneDrive\Wedding\design\*.zip`: não abertos; o primeiro tem o mesmo nome da pasta acima.

## Identidade

- Vinho escuro `#3f1418`, vinho `#73141d`, bege `#e9dac4` (já em `app/globals.css`)
- Fontes instaladas no Windows, em `C:\Users\gusta\AppData\Local\Microsoft\Windows\Fonts`:
  The Seasons (`The Seasons *.ttf`) e WT Hilton Script (`FontsFree-Net-WT-Hilton-Script-Regular.ttf`).
  O site atual usa substitutas (Playfair Display e Great Vibes). Conferir a licença de uso web.
