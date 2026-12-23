# Próximos passos do convite

Atualizado em 23/12/2026.

## Falta receber dos noivos

- [ ] Telefone ou WhatsApp do hotel: preencher `WHATSAPP_HOTEL` em `components/convite/hotel.tsx`; o link aparece sozinho
- [ ] Link do Google Maps da igreja: entra em `mapa` na parada da cerimônia, em `components/convite/programacao.tsx`
- [ ] Código do Apps Script da planilha (Extensões → Apps Script), para criar a aba nova
- [ ] Ok para subir uma branch e testar em celular de verdade pelo link da Vercel

## Visual

- [ ] A janela com as fotos dos quartos ainda usa o estilo do save the date e, no celular, as fotos ficam pequenas
      e o título encosta no botão de fechar. Refazer no estilo do convite

## Confirmação

- [ ] Criar a aba nova e fazer o script gravar nela as respostas com `source: "convite-web"`,
      sem sobrescrever as do save the date
- [ ] Ligar o envio com `NEXT_PUBLIC_CONVITE_ENVIO=1`. Até lá o formulário está em modo de teste e não grava nada
- [ ] Fazer uma confirmação real de ponta a ponta e conferir na planilha
- [ ] Noivos: remover de `data/mock-invites.json` quem não será convidado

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
