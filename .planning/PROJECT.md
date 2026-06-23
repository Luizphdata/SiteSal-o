# Studio Daniela Patrício — Site (Nuxt 4)

## What This Is

Reconstrução melhorada do site do **Studio Daniela Patrício**, uma lash designer em Betim/MG especializada em extensão de cílios (Fio a Fio, Brasileiro, Mega Brasileiro, Volume Russo) e Lash Lifting. O site atual é uma landing page estática (HTML/CSS/JS) e será reconstruído em **Nuxt 4** com visual mais moderno, melhor SEO/performance e um painel administrativo para a Daniela gerenciar serviços, preços e galeria sozinha. Público-alvo: mulheres da região de Betim que buscam realçar o olhar.

## Core Value

Uma página linda, rápida e bem encontrada no Google que converte visitantes em agendamentos (hoje via WhatsApp). Se tudo mais falhar, o site precisa fazer a cliente entrar em contato.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Current scope (v1). Building toward these. Hypotheses until shipped. -->

- [ ] Reconstruir todas as seções atuais em Nuxt 4: header/nav, hero, destaques, O Estúdio, serviços, técnicas de extensão, galeria com lightbox, depoimentos, contato + mapa, footer
- [ ] Design visual melhorado e mais moderno (mantendo a identidade: dourado/elegante, fontes Playfair Display + Outfit)
- [ ] Tema claro/escuro com alternância (já existe na base, manter e aprimorar)
- [ ] Layout totalmente responsivo (desktop + mobile com drawer)
- [ ] CTAs de WhatsApp aprimorados, com mensagem pré-preenchida por serviço/técnica
- [ ] Botão flutuante de WhatsApp
- [ ] SEO: meta tags, Open Graph, dados estruturados (LocalBusiness), sitemap, URLs limpas
- [ ] Performance: imagens otimizadas, carregamento rápido, boas notas de Core Web Vitals
- [ ] Conteúdo dinâmico: serviços/preços e galeria carregados de banco de dados (não hardcoded)
- [ ] Painel admin com login para a Daniela editar **Serviços & preços**
- [ ] Painel admin para a Daniela gerenciar a **Galeria de fotos** (adicionar/remover)
- [ ] Persistência de dados e imagens **na própria hospedagem Hostinger** (MySQL próprio, sem serviços externos)
- [ ] Arquitetura preparada ("brecha") para um futuro módulo de agendamento online e gestão de agendamentos

### Out of Scope

<!-- Explicit boundaries (para v1). Includes reasoning. -->

- Módulo de agendamento online com reserva de horários — adiado; por enquanto agendamento é via WhatsApp. A arquitetura deve deixar espaço para adicioná-lo depois.
- Painel de gestão de agendamentos — depende do módulo de agendamento acima; virá junto com ele.
- Edição de depoimentos pelo admin — não priorizado para v1; depoimentos ficam gerenciados no código por enquanto.
- Serviços de banco de dados externos na nuvem (ex: Supabase) — usuária prefere tudo dentro da hospedagem Hostinger.
- E-commerce / pagamentos online — fora do propósito do site.

## Context

- **Site base:** landing page estática em `site base/` (index.html, index.css ~1440 linhas, index.js ~200 linhas) com tema claro/escuro, lightbox de galeria, drawer mobile e animações scroll-reveal. Serve como referência de conteúdo e ponto de partida visual.
- **Assets existentes:** logos (claro/escuro), monogramas, imagens de serviços (lifting, extension), hero-bg, foto da Daniela — em `site base/assets/images/`.
- **Negócio:** estúdio individual da Daniela Patrício. Endereço: Av. Belo Horizonte, 572 - Jardim Teresópolis, Betim - MG. Horário: Terça a Sábado, 09h–19h. WhatsApp: (31) 98025-3503. Instagram: @studio_danielapatricio. Lema: "Viva bela todo dia".
- **Scaffold pronto:** projeto `nuxt-app/` com Nuxt 4.4, Vue 3.5, vue-router — atualmente só com a página de boas-vindas padrão.
- **Idioma:** todo o site e conteúdo em pt-BR.

## Constraints

- **Tech stack**: Nuxt 4 — já escolhido e scaffolded em `nuxt-app/`.
- **Hospedagem**: Hostinger — usuária já possui. Tudo deve rodar/persistir na própria hospedagem (sem serviços externos). Viabilidade de Node.js + MySQL na Hostinger precisa ser confirmada na pesquisa (define a stack do backend/admin).
- **Dependências**: banco de dados próprio (MySQL na Hostinger) para serviços e galeria.
- **Idioma**: pt-BR em toda a interface e conteúdo.
- **Identidade visual**: manter o tom elegante (dourado #D4AF37, tipografia Playfair Display + Outfit) e o lema "Viva bela todo dia".
- **Extensibilidade**: modelar dados e estrutura para acomodar agendamento online no futuro sem reescrever.

## Key Decisions

<!-- Decisions that constrain future work. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Reconstruir em Nuxt 4 | Usuária já criou o scaffold; permite SSR/SSG, SEO e componentização | — Pending |
| Agendamento via WhatsApp no v1 | Simplicidade; evita complexidade de calendário/disponibilidade agora | — Pending |
| Tudo self-hosted na Hostinger (MySQL próprio) | Preferência da usuária por não depender de serviços externos | — Pending |
| Admin edita apenas Serviços/preços e Galeria no v1 | Foco no que muda com mais frequência; depoimentos ficam no código | — Pending |
| Deixar "brecha" arquitetural para agendamento futuro | Evitar reescrita quando o módulo de agendamento for adicionado | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-06-23 after initialization*
