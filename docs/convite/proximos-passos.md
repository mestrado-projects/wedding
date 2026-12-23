# Próximos passos do convite

Atualizado em 23/12/2026.

## Falta receber dos noivos

- [ ] Ok para subir uma branch e testar em celular de verdade pelo link da Vercel

## Visual

- [ ] A janela com as fotos dos quartos ainda usa o estilo do save the date e, no celular, as fotos ficam pequenas
      e o título encosta no botão de fechar. Refazer no estilo do convite

## Confirmação

- O envio já está ligado e grava na aba "Convite". `NEXT_PUBLIC_CONVITE_ENVIO=0` no `.env.local` o desliga só no computador.
  Mudou o script? Em Gerenciar implantações, editar a atual com "Nova versão" (implantação nova mudaria a URL)
- [ ] Repetir uma confirmação de ponta a ponta no endereço publicado
- [ ] Convite `inv-037` em espera: ainda não respondeu ao save the date; segue na lista até os noivos decidirem

## Publicação

- [ ] Criar o subdomínio `convite.yaraegustavo.online` e apontar para `/convite`.
      O QR code impresso leva a ele, então precisa estar no ar antes de entregar os convites
- [ ] Remover o `noindex` de `app/convite/page.tsx`, se quiserem que apareça em buscas

## Save the date (site antigo)

- [ ] A lista de convidados ainda vai no JavaScript público da página
- [ ] A tela de prazo encerrado diz "02 de agosto", mas o prazo era 31 de agosto

## Impressos

- [ ] Convite: a cedilha de "Recepção" encosta em "Chalés"
- [ ] Cartão de presença: faltam as marcas de corte nos cantos
