# Convite: referência e opções de animação

Pesquisa de 22/12/2026.

## O vídeo de referência

https://www.instagram.com/p/Dg61WGDyqgC/ (o convite aparece de ~5s a ~45s)

1. Mesa vista de cima, com sombra de luz natural. Envelope fechado, fio e lacre de cera, "Para Fátima Lima".
2. Toque no lacre: ele se solta e cai no canto, o fio sai para os lados.
3. A aba abre em 3D e mostra o forro de renda.
4. O cartão sobe do envelope, passa para a frente e a câmera aproxima; os textos aparecem em sequência.
5. Botões "ver detalhes" e "deixar mensagem".
6. Página de rolagem: aquarela do casal, carta com o nome do convidado, mapa, programação, local, fotos, traje, lua de mel, formulário.

Pelo que se vê, são camadas 2D com sombras boas e uma dobra em perspectiva; não parece exigir 3D real.

## Referências

| Referência | O que aproveitar | Licença |
|---|---|---|
| [FedericoLuigiDOrsi/wedding-invitation](https://github.com/FedericoLuigiDOrsi/wedding-invitation) | **A mais próxima.** GSAP, mobile, aquarela, lacre, caminho ilustrado da igreja à festa | Sem licença |
| [f4ww4z/digital-wedding-invitation](https://github.com/f4ww4z/digital-wedding-invitation) | Envelope 3D com nome do convidado, lacre quebra, giroscópio | MIT |
| [TheDanielOkpara/wedding-invitation](https://github.com/TheDanielOkpara/wedding-invitation) ([demo](https://wedding-invitation-delta-gray.vercel.app)) | Lacre, abertura em cortina, coreografia de rolagem | Sem licença |
| [atzougkarakis/wedding-invitation](https://github.com/atzougkarakis/wedding-invitation) ([demo](https://wedding-invitation-beta-navy.vercel.app)) | Envelope simples em React + CSS 3D | Sem licença |
| [weddingly-builder](https://github.com/dannycahyo/weddingly-builder) | Envelope com Framer Motion | MIT |
| [21st.dev: Envelope with Ribbon](https://21st.dev/@cathedral/components/le-invite-scroll-to-unwrap) | Three.js: fita desata, envelope e vellum. Demo não carregou no teste; exige conta | MIT |
| [21st.dev: Paper Fold Section](https://21st.dev/@ajith66310/components/paper-fold-section) | Carta desdobrando, Three.js + GSAP; exige conta | MIT |
| [Codrops: Real Folds, Real Fire](https://tympanus.net/codrops/2026/10/18/real-folds-real-fire/) | Papel 3D que dobra, em React. Só visto pelo resumo da busca | A conferir |
| [Framer: Invitation Reveal](https://www.framer.com/marketplace/components/invitation-reveal/) | Referência visual (pago, US$ 9) | Comercial |
| CodePen: [Letter opening](https://codepen.io/peiche/pen/naYmMb), [MrBlank](https://codepen.io/MrBlank/pen/JjXxovL) | Mecânica da aba em CSS. Só vistos pelo resumo da busca | A conferir |

"Sem licença" significa que o autor não autorizou cópia, mesmo sem fins comerciais: usar como inspiração.
Código para copiar deve vir dos MIT.

## Opções

**A. Camadas 2.5D com GSAP (recomendada).** Nossa arte recortada em camadas, CSS 3D para a aba e GSAP para a coreografia.
Mais parecida com o vídeo, usa as aquarelas sem distorção e é a mais leve no celular. Exige recortar bem as artes.

**B. Papel em 3D real (Three.js / React Three Fiber).** Dobras, luz e giroscópio reais.
Mais impacto, porém mais peso, mais trabalho e mais risco em celular antigo.

**C. Vídeo pré-renderizado + página.** Visual livre e execução simples.
Texto e nome do convidado ficam presos no vídeo ou sobrepostos; pior nitidez e mais dados móveis.

GSAP é gratuito desde 2025, incluindo os plugins antes pagos
([anúncio](https://webflow.com/blog/gsap-becomes-free), [licença](https://gsap.com/community/standard-license/)).

## Roteiro proposto (opção A)

1. Envelope vinho sobre fundo bege, lacre com o monograma YG. "Toque para abrir".
2. O lacre solta, a aba abre e revela o forro na estampa toile.
3. Os dois dragões da estampa saem voando do forro; a folha sai dobrada, com o verso estampado, e se desdobra inteira, já impressa e vista de longe, em sanfona; depois uma única aproximação no convite (`folha-dobrada.ts` copia as seções reais).
4. Ao rolar, os cartões saem da pilha na ordem do impresso: Weekend Details, Mala, Dress Code, RN.
5. No Weekend Details, a linha tracejada se desenha conforme a rolagem, com um dragão percorrendo o caminho.
6. "A sua presença é o nosso presente!" e a confirmação, reaproveitando o fluxo atual.

Cuidados: Enter ou Esc pula a animação (sem botão), `prefers-reduced-motion`, celular primeiro, som só depois do toque (se houver).

Nome no envelope: o QR impresso é igual para todos, então quem chega por ele vê um envelope genérico.
O nome só aparece com link individual (ex.: enviado por WhatsApp) ou depois da busca.

## Decisões

- [x] Mesmo repo, mesma planilha com aba nova
- [x] Todos os convidados; remoção manual em `data/mock-invites.json`
- [x] Confirmar de novo, no mesmo fluxo; prazo 07/03/2027
- [x] Animação: opção A
- [x] Sem nome do convidado no envelope
- [ ] Código do Apps Script (não está no repo)
- [ ] Criar o subdomínio `convite.yaraegustavo.online` antes de entregar os impressos
- [x] Convite busca convidados no servidor (o save the date ainda não)

## O que está construído

Rota `/convite`, componentes em `components/convite/`:

- `abertura-envelope.tsx`: envelope, voo dos dragões, zoom da folha enquanto os dragões voam ao destino, sempre do mesmo tamanho (GSAP)
- `programacao.tsx`: Weekend Details; o dragão segue a linha tracejada conforme a rolagem
- `guias.tsx`: mala, dress code e Rio Grande do Norte
- `hotel.tsx`: fotos do hotel e convite para orçar noites extras
- `confirmacao.tsx`: confirmação; busca pelo servidor em `app/api/convite/convidados`
- Fontes: Bellefair e Pinyon Script, equivalentes livres de The Seasons e WT Hilton
- Arte em `public/convite/`, recortada dos originais. Os textos do convite principal são os contornos do PDF

O que falta está em [proximos-passos.md](proximos-passos.md).
