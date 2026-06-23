# Requirements — Studio Daniela Patrício (Nuxt 4)

**Milestone:** v1 — Site reconstruído e melhorado, com conteúdo dinâmico e painel admin
**Defined:** 2026-06-23
**Stack confirmada:** Nuxt 4 híbrido (SSR) + Nitro + MySQL na Hostinger (plano Business/Cloud) · Drizzle ORM · nuxt-auth-utils · @nuxt/image · @nuxtjs/seo · @nuxt/ui

---

## v1 Requirements

### Site & Conteúdo (SITE)

- [ ] **SITE-01**: Visitante vê a página inicial com todas as seções do site atual reconstruídas em Nuxt 4: hero, destaques, O Estúdio, serviços, técnicas de extensão, galeria, depoimentos, contato + mapa e rodapé
- [ ] **SITE-02**: Visitante vê os cards de serviços (Lash Lifting, Extensão de Cílios) com nome, descrição e duração, carregados do banco de dados
- [ ] **SITE-03**: Visitante vê as técnicas de extensão explicadas (Fio a Fio, Brasileiro, Mega Brasileiro, Volume Russo)
- [ ] **SITE-04**: Visitante vê a galeria de resultados carregada do banco de dados, e amplia qualquer foto em um lightbox acessível
- [ ] **SITE-05**: Visitante vê depoimentos de clientes, a seção "O Estúdio" com foto da Daniela e mensagens de higiene/segurança
- [ ] **SITE-06**: Visitante vê endereço, horário de funcionamento (Ter–Sáb, 09h–19h) e o mapa do estúdio em Betim/MG

### Design & Experiência (DESIGN)

- [ ] **DESIGN-01**: Visitante navega em layout totalmente responsivo, otimizado para mobile (maioria do tráfego), incluindo menu drawer no celular
- [ ] **DESIGN-02**: Visitante alterna entre tema claro e escuro, com a preferência mantida entre visitas
- [ ] **DESIGN-03**: Visitante vê a identidade visual elegante mantida e modernizada (dourado, tipografia Playfair Display + Outfit) com animações suaves de scroll

### Conversão / WhatsApp (CONV)

- [ ] **CONV-01**: Visitante inicia conversa no WhatsApp a partir de qualquer CTA, com mensagem pré-preenchida em pt-BR específica do contexto (serviço/técnica escolhido)
- [ ] **CONV-02**: Visitante acessa um botão flutuante de WhatsApp presente em todas as telas
- [ ] **CONV-03**: Visitante toca para ligar (click-to-call) e para abrir a localização no mapa (click-to-map) direto do celular
- [ ] **CONV-04**: Visitante acessa o Instagram do estúdio a partir do site

### SEO & Performance (SEO)

- [ ] **SEO-01**: O conteúdo dinâmico (serviços e galeria) é renderizado no servidor (SSR) e aparece no HTML inicial, visível para o Google
- [ ] **SEO-02**: O site publica dados estruturados BeautySalon (JSON-LD) com NAP (nome, endereço, telefone) consistente entre seção de contato, rodapé e schema
- [ ] **SEO-03**: O site tem meta tags e Open Graph por página, `lang="pt-BR"`, sitemap.xml e robots.txt
- [ ] **SEO-04**: As páginas atingem boas notas de Core Web Vitals no mobile (LCP < 2,5s, CLS < 0,1), com imagens otimizadas (WebP/AVIF via @nuxt/image) e fontes auto-hospedadas

### Conteúdo Dinâmico / Dados (DATA)

- [ ] **DATA-01**: Serviços e fotos da galeria são persistidos em banco de dados MySQL na própria hospedagem Hostinger (sem serviços externos)
- [ ] **DATA-02**: A camada de dados isola todo o SQL em um repositório no servidor; componentes só consomem endpoints `/api/*` (público, somente leitura)

### Painel Admin (ADMIN)

- [ ] **ADMIN-01**: A Daniela faz login em um painel administrativo protegido por sessão segura (sem provedor externo)
- [ ] **ADMIN-02**: A Daniela cria, edita e remove serviços (nome, descrição, duração, técnica, ordem, visível/oculto) pelo painel — sem exibir preços no site
- [ ] **ADMIN-03**: A Daniela adiciona e remove fotos da galeria pelo painel, com upload seguro (validação de tipo por magic bytes, limite de tamanho, nome de arquivo UUID) e otimização automática da imagem
- [ ] **ADMIN-04**: Mudanças feitas no painel aparecem no site público sem necessidade de novo deploy

### Arquitetura para o Futuro (ARCH)

- [ ] **ARCH-01**: O modelo de dados de serviços já inclui campos para o futuro módulo de agendamento (`duration_min`, `slug`, `active`) e há um ponto único de troca de CTA (composable `useWhatsApp()`), de forma que adicionar agendamento online depois seja aditivo (sem reescrever o site)

### Deploy (DEPLOY)

- [ ] **DEPLOY-01**: O site roda em produção na Hostinger (plano Business/Cloud) com Node.js SSR + MySQL, variáveis de ambiente no hPanel e diretório de uploads persistente entre deploys
- [ ] **DEPLOY-02**: Os CTAs de WhatsApp e o desempenho são validados em um dispositivo real e na URL de produção após o deploy

---

## v2 / Deferidos (não agora — arquitetura preparada)

- [ ] **Agendamento online dentro do site** (calendário, horários disponíveis, confirmação) — construído sobre o seam do v1 (ARCH-01)
- [ ] **Painel de gestão de agendamentos** para a Daniela — vem junto com o módulo de agendamento
- [ ] **FAQ / cuidados pós-procedimento** — ganho fácil de SEO/conversão; pode entrar como v1.x
- [ ] **Galeria antes/depois** pareada — quando houver fotos pareadas
- [ ] **Grid curado do Instagram** — se o CTR para o Instagram for baixo
- [ ] **Faixa de certificações/treinamentos** — quando houver credenciais a exibir
- [ ] **Exibição opcional de preços** — campo já previsto no modelo, desligado por decisão atual

---

## Out of Scope (v1)

- **Agendamento online com reserva de horários** — adiado; agendamento é via WhatsApp no v1 (a arquitetura deixa a "brecha").
- **Pagamentos / depósitos online** — fora do propósito do site.
- **Exibição de preços no site** — decisão da dona: conversão de valores acontece no WhatsApp.
- **Edição de depoimentos pelo admin** — baixa frequência de mudança; ficam no código no v1.
- **Serviços externos de banco/armazenamento na nuvem (ex: Supabase)** — preferência por tudo self-hosted na Hostinger.
- **Widget de chat de terceiros e feed do Instagram auto-embarcado** — prejudicam Core Web Vitals; usar links/CTAs leves.
- **Multi-idioma, contas de cliente, blog/CMS completo** — fora do escopo de um site de estúdio individual.

---

## Traceability

<!-- Filled by roadmap: maps each REQ-ID to the phase that delivers it. -->

| REQ-ID | Phase |
|--------|-------|
| SITE-01 | Phase 3 |
| SITE-02 | Phase 3 |
| SITE-03 | Phase 3 |
| SITE-04 | Phase 3 |
| SITE-05 | Phase 3 |
| SITE-06 | Phase 3 |
| DESIGN-01 | Phase 3 |
| DESIGN-02 | Phase 3 |
| DESIGN-03 | Phase 3 |
| CONV-01 | Phase 3 |
| CONV-02 | Phase 3 |
| CONV-03 | Phase 3 |
| CONV-04 | Phase 3 |
| SEO-01 | Phase 4 |
| SEO-02 | Phase 4 |
| SEO-03 | Phase 4 |
| SEO-04 | Phase 4 |
| DATA-01 | Phase 2 |
| DATA-02 | Phase 2 |
| ADMIN-01 | Phase 5 |
| ADMIN-02 | Phase 5 |
| ADMIN-03 | Phase 6 |
| ADMIN-04 | Phase 5 |
| ARCH-01 | Phase 2 |
| DEPLOY-01 | Phase 7 |
| DEPLOY-02 | Phase 7 |

**Coverage:** 26/26 v1 requirements mapped, each to exactly one phase.

*Note: Phase 1 (Foundation + Hostinger Confirmation) closes no v1 REQ-ID directly; it is the enabling foundation for the backend, admin, and deploy phases and resolves the Hostinger plan gate.*

---

*Requirements defined: 2026-06-23*
*Traceability mapped: 2026-06-23 (roadmap)*
