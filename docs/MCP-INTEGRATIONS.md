# Wezten — MCP Integrations Plan

This document tracks Model Context Protocol (MCP) server integrations for **Wezten**. Per engineering policy, MCP servers are evaluated and connected **one by one** with least-privilege permissions and zero credentials stored in tracked files.

---

## Current Antigravity Environment Status

| MCP Server | Status | Notes |
|---|---|---|
| **Cloudflare** (`cloudflare_cloudflare`) | **Connected** | Installed via official Cloudflare plugin (`workers_diagram`, `docs`, `dns_records`, `d1_studio`, `whoami`, `search`, `execute`). |
| **GitHub** | **Pending (Next Recommended — #1)** | Ready to connect first after your approval. |
| **Context7** | **Pending (#2)** | Available as official Antigravity Marketplace plugin (`antigravity-plugins-partners/plugin/context7`). |
| **Supabase** | **Pending (#3)** | Available as official Antigravity Marketplace plugin (`antigravity-plugins-partners/plugin/supabase`). |
| **Playwright** | **Pending (#4)** | Official `@playwright/mcp` stdio server (or built-in browser subagent). |
| **PostgreSQL** | **Pending (#5)** | Read-only local DB inspection via official Postgres MCP. |
| **Sentry** | **Optional (#6)** | Connect when deploying to staging/production. |
| **Figma** | **Optional (#7)** | Available as official Marketplace plugin (`antigravity-plugins-partners/plugin/figma`) if Figma files are used. |
| **Filesystem** | **Not Needed** | Antigravity already provides sandboxed native workspace file tools (`read_file`, `write_file`, `edit_file`). |
| **Sequential Thinking** | **Optional** | Only needed if explicitly desired; modern reasoning models handle multi-step planning natively. |

---

## Prioritized Integration Specifications

### 1. GitHub MCP *(Next Recommended to Connect)*
- **Official Source**: `https://github.com/github/github-mcp-server` (GitHub Official)
- **Purpose**: Manage repository `sayeesx/calton`, branches, issues, pull requests, and CI workflow runs directly from Antigravity.
- **Configuration**: Streamable HTTP (`https://api.githubcopilot.com/mcp/`) with OAuth/PAT, or local stdio Docker/binary in `~/.gemini/config/mcp_config.json`.
- **Permissions**: Start with repo-scoped access (`contents: read/write`, `pull_requests: read/write`, `issues: read/write`) restricted to `sayeesx/calton`. Avoid org-wide admin or delete-repo scopes.
- **Security Risks**: Write scopes can push commits or merge PRs; never store PATs inside the repo.
- **Verification**: List branches and recent commits on `sayeesx/calton`.
- **Status**: **Pending**

### 2. Context7 MCP
- **Official Source**: Upstash Context7 (`antigravity-plugins-partners/plugin/context7`)
- **Purpose**: Fetch up-to-date official documentation for Next.js 15, Drizzle ORM, Tailwind CSS, Zod, and Playwright without stale training data.
- **Credentials**: None required for basic usage (optional API key for higher rate limits).
- **Permissions**: Read-only documentation lookup.
- **Security Risks**: Minimal (read-only external docs).
- **Verification**: Query Next.js 15 `generateMetadata` or Drizzle ORM `onConflictDoUpdate` docs.
- **Status**: **Pending**

### 3. Supabase MCP
- **Official Source**: Official Supabase Antigravity plugin (`antigravity-plugins-partners/plugin/supabase`)
- **Purpose**: Inspect Supabase PostgreSQL schemas, verify RLS policies, manage migrations, and check project logs in staging/production.
- **Credentials**: Supabase OAuth / project-scoped access token (configured in Plugins Manager, never in repo).
- **Permissions**: Prefer read-only mode (`--read-only`) during audits; enable write mode only for intentional schema changes on staging.
- **Security Risks**: High if granted unrestricted production write access; separate staging and production projects.
- **Verification**: List tables and verify RLS status on `rfqs` and `messages`.
- **Status**: **Pending**

### 4. Cloudflare MCP
- **Official Source**: Official Cloudflare Antigravity plugin (`cloudflare_cloudflare`)
- **Purpose**: Manage Cloudflare DNS, CDN, Workers, and documentation lookups.
- **Status**: **Connected** (verify sign-in via `whoami` before modifying DNS/Workers).

### 5. Playwright MCP
- **Official Source**: `https://github.com/microsoft/playwright-mcp` (`npx @playwright/mcp@latest`)
- **Purpose**: Interactive browser verification, accessibility snapshots, and visual regression debugging.
- **Credentials**: None.
- **Permissions**: Local browser process only.
- **Security Risks**: Low (never navigate to untrusted origins while authenticated to production admin).
- **Status**: **Pending**

### 6. PostgreSQL MCP (Read-Only)
- **Official Source**: `@modelcontextprotocol/server-postgres` (or Postgres MCP Pro in read-only mode)
- **Purpose**: Fast read-only SQL inspection and `EXPLAIN ANALYZE` query tuning against local Docker Postgres (`localhost:5433/wezten`).
- **Permissions**: Connect strictly with read-only role or `app_user` (never superuser for ad-hoc exploration).
- **Status**: **Pending**

### 7. Sentry MCP *(Optional — Production)*
- **Official Source**: `https://mcp.sentry.dev/mcp` (Sentry Official)
- **Purpose**: Triage production exceptions and trace slow Route Handlers.
- **Status**: **Optional / Pending**

### 8. Figma MCP *(Optional — Design)*
- **Official Source**: Official Figma plugin (`antigravity-plugins-partners/plugin/figma`)
- **Purpose**: Inspect design frames and tokens if Figma mockups are introduced.
- **Status**: **Optional / Pending**

---

## Investigation of Additional Requested Integrations
- **Next.js & Drizzle ORM**: Best covered via **Context7 MCP** (official live docs) + local CLI (`next build`, `drizzle-kit`). Next.js 15/16 dev MCP is experimental and not required for stable builds.
- **Google Search Console**: No single universally maintained official Google MCP yet; connect via official Google Search Console API once Wezten is live on a production domain.
- **Lighthouse / Performance Auditing**: Covered cleanly via local `lighthouse` CLI or Chrome DevTools Plugin (`antigravity-plugins-official/plugin/chrome-devtools-plugin`).
- **External Agricultural Trade APIs (UN Comtrade, FAOSTAT, USDA, Eurostat)**: Implemented directly as modular typed connectors in `src/lib/ingestion/` rather than MCPs so ingestion is deterministic, auditable, deduplicated, and scheduled.
