# Phase 1: Foundation + Hostinger Confirmation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-23
**Phase:** 1-Foundation + Hostinger Confirmation
**Areas discussed:** Base visual / estilo, Reaproveitamento do site base

---

## Gray Area Selection

| Option | Description | Selected |
|--------|-------------|----------|
| Dados da Hostinger | Como obter infos do hPanel (plano, Node, MySQL, conexões) | |
| Banco de desenvolvimento | Onde fica o MySQL no dev (local, Docker, Hostinger) | |
| Base visual / estilo | @nuxt/ui (Tailwind) vs portar CSS atual vs híbrido | ✓ |
| Reaproveitar o site base | Quanto reaproveitar de `site base/` vs recomeçar limpo | ✓ |

**Note:** User deferred "Dados da Hostinger" and "Banco de desenvolvimento" to Claude's discretion (captured as D-07, D-08 in CONTEXT.md).

---

## Base Visual / Estilo

### Visual público
| Option | Description | Selected |
|--------|-------------|----------|
| Manter fiel + modernizar | Preservar identidade (dourado, Playfair, elegante) e refinar | ✓ |
| Redesenhar bastante | Visual novo, menos preso ao layout atual | |
| Você decide | Confiar na recomendação de design | |

**User's choice:** Manter fiel + modernizar

### Ferramenta CSS
| Option | Description | Selected |
|--------|-------------|----------|
| Tailwind + @nuxt/ui | Padrão moderno do Nuxt; recria o visual + telas do admin | ✓ |
| Portar seu CSS atual | Reaproveitar index.css quase como está | |
| Híbrido | CSS portado no público + @nuxt/ui no admin | |

**User's choice:** Tailwind + @nuxt/ui (recriar o visual com ele)

---

## Reaproveitamento do site base

### Assets atuais
| Option | Description | Selected |
|--------|-------------|----------|
| Reaproveitar tudo | Migrar logos, imagens, textos e conteúdo | |
| Só os assets, textos eu reviso | Trazer imagens/logos, revisar textos depois | |
| Recomeçar limpo | Usar site atual só como referência, sem migrar arquivos | ✓ |

**User's choice:** Recomeçar limpo

### Esclarecimento — Logo e fotos
| Option | Description | Selected |
|--------|-------------|----------|
| Código limpo, mas reaproveitar logo+fotos | Código do zero, mas usar logo e fotos reais do site base | ✓ |
| Limpo de tudo — vou fornecer novos | Código, logo e fotos do zero; placeholders por enquanto | |
| Você decide | Caminho mais prático | |

**User's choice:** Código limpo, mas reaproveitar logo+fotos
**Notes:** Resolves the tension between "manter fiel ao visual" and "recomeçar limpo" — code starts fresh, but real brand assets (logo + photos) are reused. Existing pt-BR copy treated as content source since it is real and accurate.

---

## Claude's Discretion

- **Hostinger details (D-07):** Plan to include an hPanel checklist task for the user (plan name, Node version, MySQL credentials, max_user_connections). Verify-not-block (plan confirmed Business/Cloud).
- **Development database (D-08):** Recommended local/Docker MySQL for dev via `.env`; avoid pointing dev at production.
- **Tooling (D-09):** npm, TypeScript, ESLint+Prettier recommended.
- **Deploy wiring (D-10):** Deferred to Phase 7.

## Deferred Ideas

- Theme toggle behavior, scroll-reveal, lightbox → Phase 3
- GitHub auto-deploy, hPanel env vars, persistent uploads → Phase 7
- MySQL schema, repositories, public API → Phase 2
