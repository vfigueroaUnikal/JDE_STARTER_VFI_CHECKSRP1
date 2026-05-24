---
name: jde-e1pages
description: Create, review, improve, and integrate JD Edwards EnterpriseOne E1 Pages using vanilla HTML, CSS, and JavaScript. Use when Codex works on E1 Pages, AIS Server calls, Orchestrator integrations, External Forms or Personal Forms embedded in JDE, dual JDE/LOCAL execution, enterprise UX/UI, responsive E1-compatible frontend pages, or security reviews for JDE frontend code.
---

# JDE E1 Pages

Use this skill to build and maintain E1 Pages for JD Edwards EnterpriseOne with enterprise-safe HTML, CSS, and JavaScript. Prefer the repository's existing templates, snippets, and guidelines before inventing new structure.

## Quick Workflow

1. Read `AGENTS.md` in the active repo and follow project-specific JDE rules.
2. Inspect `e1pages/README.md`, `e1pages/guidelines/`, `e1pages/templates/`, and `e1pages/snippets/` when those paths exist.
3. Choose the smallest suitable starting point:
   - `e1pages/examples/personal-form-plantilla-v0/` by default for Personal Forms, External Forms, or embedded JDE pages that should start from the canonical `PERSONAL_FORM_PLANTILLA_V0` appearance.
   - `basic-page` for a simple operational page.
   - `dashboard-page` for KPIs, filters, and tables.
   - `orchestration-widget-page` for AIS/Orchestrator interaction.
   - `jde-integrated-external-form` for External Forms or Personal Forms embedded in JDE with dual `JDE`/`LOCAL` execution.
4. Keep implementation vanilla: no frameworks, bundlers, external CDNs, or runtime dependencies unless the user explicitly asks.
5. Separate configuration, validation, payload construction, remote calls, state rendering, and DOM updates.
6. Verify loading, success, empty, validation-error, HTTP-error, AIS-error, and functional-error states.
7. Before final delivery, check that no credentials, tokens, sensitive URLs, real server names, or personal data were added.

## Reference Loading

Load only the reference needed for the task:

- `references/e1page-workflow.md`: use for creating or restructuring an E1 Page.
- `references/ais-orchestrator-integration.md`: use for AIS Server or Orchestrator calls.
- `references/review-checklist.md`: use for reviews, hardening, or pre-delivery checks.
- `references/jde-integrated-external-forms.md`: use for embedded JDE External Forms, Personal Forms, AIS dual-mode behavior, `FISTRUCT`, `deviceName`, and ZIP packaging.

Also prefer local repo files when present:

- `e1pages/guidelines/ux-ui.md`
- `e1pages/guidelines/security.md`
- `e1pages/guidelines/responsive-design.md`
- `e1pages/guidelines/jde-integration.md`
- `e1pages/guidelines/ais-dual-mode.md`
- `e1pages/guidelines/jde-data-access.md`
- `e1pages/guidelines/jde-external-form-ux.md`
- `e1pages/examples/personal-form-plantilla-v0/`
- `e1pages/templates/jde-integrated-external-form/`
- `e1pages/snippets/*.js`
- `prompts/crear-e1page.md`
- `prompts/integrar-e1page-orchestrator.md`
- `prompts/mejorar-e1page-ux.md`

## Implementation Rules

- Use semantic, accessible HTML.
- Use responsive CSS with a sober enterprise UI.
- For Personal Forms, External Forms, or embedded JDE pages, preserve the canonical `PERSONAL_FORM_PLANTILLA_V0` visual baseline unless the user explicitly asks for a different design: sticky header, `(i)` modal, refresh action, connection badge, master context bar, enterprise panels, visible states, collapsible technical log, and modal structure.
- Use JavaScript modules-by-function in plain files; avoid global sprawl.
- Centralize non-sensitive config in a clear object.
- Never hardcode credentials, tokens, real AIS URLs, or internal hostnames.
- In `LOCAL`, AIS REST base URLs must include `/jderest` and endpoints are appended as `/v2/...`; e.g. `https://ais.example.com/jderest` + `/v2/dataservice`.
- For embedded JDE pages, preserve dual `JDE`/`LOCAL` behavior, keep `deviceName` in `LOCAL`, and do not send manual tokens through the JDE bridge.
- For AIS troubleshooting, preserve the canonical collapsible `Log AIS` viewer pattern: `log-section`, `log-toggle`, `ais-log`, chevron open/close, dark preformatted output, URL, request JSON, response JSON, duration and status.
- Mask `password`, `pass`, `pwd`, `token`, and `ps_token` recursively before writing logs or UI diagnostics.
- Validate all user inputs before calling AIS or an orchestration.
- Return and handle JSON-friendly structures.
- Translate technical errors into actionable user messages while preserving useful diagnostics for developers.
- Use functional, non-sensitive identifiers for traceability.
- Document assumptions when business context is missing.

## File Shape

For a normal E1 Page, prefer:

```text
e1pages/<page-name>/
  index.html
  styles.css
  script.js
```

Use kebab-case for page folders and clear verb-led JavaScript function names, such as `loadOrders`, `buildPayload`, `renderTable`, `showError`, and `setLoading`.

## Delivery Standard

Deliver code that can be copied into EnterpriseOne Page Composer or used from the repo template with minimal adaptation. Mention placeholders that the project owner must replace, such as orchestration names, input contracts, output contracts, and environment-specific AIS integration hooks.
