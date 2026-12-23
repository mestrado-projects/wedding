# Próximos passos do convite

Atualizado em 23/12/2026.

## Falta receber dos noivos


## Visual

- [ ] A janela com as fotos dos quartos ainda usa o estilo do save the date e, no celular, as fotos ficam pequenas
      e o título encosta no botão de fechar. Refazer no estilo do convite

## Confirmação

- O envio já está ligado e grava na aba "Convite". `NEXT_PUBLIC_CONVITE_ENVIO=0` no `.env.local` o desliga só no computador.
  Mudou o script? Em Gerenciar implantações, editar a atual com "Nova versão" (implantação nova mudaria a URL)
- [ ] Repetir uma confirmação de ponta a ponta no endereço publicado
- [ ] Convite `inv-037` em espera: ainda não respondeu ao save the date; segue na lista até os noivos decidirem

## Publicação

- [ ] Criar o subdomínio `convite.yaraegustavo.online` na Vercel e no DNS; ele já abre direto no convite (`next.config.mjs`).
      O QR code impresso leva a ele, então precisa estar no ar antes de entregar os convites
- [ ] Remover o `noindex` de `app/convite/page.tsx`, se quiserem que apareça em buscas

## Save the date (site antigo)

- [ ] O repositório no GitHub é público e a lista antiga continua no histórico dele: torná-lo privado ou limpar o histórico
- A lista de convidados fica na variável `CONVIDADOS` (Vercel e `.env.local`), lida só no servidor. Para mudar: editar
  `data/convidados.json` (fora do Git), rodar `npm run convidados`, colar `data/convidados.env.txt` na Vercel e publicar de novo
- [ ] A tela de prazo encerrado diz "02 de agosto", mas o prazo era 31 de agosto

## Impressos

- [ ] Convite: a cedilha de "Recepção" encosta em "Chalés"
- [ ] Cartão de presença: faltam as marcas de corte nos cantos
