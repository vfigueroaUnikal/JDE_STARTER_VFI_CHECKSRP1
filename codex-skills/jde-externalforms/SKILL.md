---
name: jde-externalforms
description: Guidance for implementing, reviewing, and troubleshooting JD Edwards EnterpriseOne External Forms or Personal Forms built with HTML, CSS, and vanilla JavaScript. Use when Codex needs to work with dual JDE/LOCAL execution, FISTRUCT master parameters, AIS DataService, FormService, AppStack, BSFN calls, JDE bridge behavior, deviceName handling in LOCAL, mandatory info modals, environment or user resolution, close/return behavior, reservation cleanup, assisted JDE inputs, or ZIP packaging for classic-page import.
---

# JDE ExternalForms

Use this skill for classic pages, External Forms, and Personal Forms that must run both embedded inside JD Edwards EnterpriseOne and standalone in LOCAL development mode.

Treat dual-mode behavior, AIS safety rules, visible context, and the `(i)` information modal as base requirements unless the user explicitly asks to change them.

## Quick Start

1. Read local project guidance first if these files exist: `AGENTS.md`, `JDE_Base.md`, `README.md`, `INICIO_PROYECTO.md`.
2. If the repo contains `e1pages/examples/personal-form-plantilla-v0/`, use it as the default clone source and preserve the `PERSONAL_FORM_PLANTILLA_V0` appearance.
3. Identify the master parameter and how it enters the page in `JDE` and `LOCAL`.
4. Classify each server interaction as `DataService`, BSFN, `FormService` query grid, `FormService` edit flow, `AppStack`, or CRUD.
5. Keep AIS details inside the client layer, normally `ais-client.js`; keep UI logic in `main.js`; keep structure in `home.html`.
6. Preserve the header, connection status, visible master context, and mandatory `(i)` modal.
7. Validate syntax and packaging before considering the page ready.

## Non-Negotiable Rules

- Preserve dual execution: `JDE` and `LOCAL`.
- Detect `JDE` with `FISTRUCT` or equivalent bridge helpers; do not hardcode production identifiers in `JDE`.
- Read the master parameter from `FISTRUCT[0].value` in `JDE` unless the project documents another interconnect contract.
- For multi-value `FISTRUCT`, prefer named metadata (`id`, `name`, `description`, alias) and use positional order only as a documented fallback.
- Allow a local fallback through query string or a test constant in `LOCAL`.
- Authenticate with `tokenrequest` only in `LOCAL`.
- Include `deviceName` in `LOCAL` AIS requests; do not send manual `token` or `deviceName` through the JDE bridge.
- In `LOCAL`, define AIS REST base URLs with `/jderest` included, then append `/v2/tokenrequest`, `/v2/dataservice`, `/v2/formservice`, etc.
- Resolve environment and user from the active JDE session when running inside `JDE`.
- Allow environment switching only in `LOCAL`.
- Keep the `(i)` icon visible in the header at all times, including a visual fallback if the SVG fails.
- Avoid editing `e1pagehelper.js` unless the change is exceptional and necessary.
- In `JDE`, treat authentication and logout as owned by the EnterpriseOne session; do not call AIS logout endpoints from embedded pages unless explicitly required and tested.

## Data Access Decision Guide

### Use `DataService`

Use `DataService` when the real source is a table or view and the page does not need the behavior of a specific JDE form.

Typical examples:

- `F0101`
- `F0116`
- `F0010`
- `F0005`
- `F0092` / `V0092A`
- `F0401`
- `F0401T`

Rules:

- Read `DataService` values with `val()`.
- Preserve exact working `returnControlIDs` and query `controlId` values from Postman, Orchestrator exports, or AIS logs.
- For normal table reads, do not invent table-prefixed aliases such as `F0101.ABAN8` when the validated data item is `F0101.AN8`.
- For views or special cases, keep fully qualified identifiers exactly when a working request confirms them, such as `F0092.USER`, `F0092.AN8`, `V0092A.UGRP`, `F0010.CO`, or `F0010.NAME`.

### Use BSFN `GetUDC`

Use BSFN `GetUDC` when the screen needs a UDC description and `SY`, `RT`, and `KY` are known.

Rules:

- Prefer `GetUDC` over direct `F0005` reads when this pattern is validated for the project.
- Use user language when available; use `S` for Spanish only when confirmed by the project.
- Display as `KY - description 1` or `KY - description 1 - description 2`.

### Use `FormService` Query

Use `FormService` query flows when the functional truth already lives in a JDE form or grid and you want that behavior, filtering, or derived logic.

Rules:

- Normalize grid rows once.
- Do not apply `val()` to values that already come from `parseFormServiceGrid()`.

### Use `FormService` Edit

Use `FormService` edit flows for create, update, delete, row selection, and button actions.

Follow this pattern:

1. Open the form.
2. Set headers or QBE.
3. Run `Find`.
4. Resolve `rowIndex` if needed.
5. Apply `SelectRow`, `SetControlValue`, or similar actions.
6. Save with the expected form action.

Rule:

- Treat `rowIndex` as transient UI state, not as a business key.

### Use `AppStack`

Use `AppStack` when data or actions are only available after real JDE form navigation.

Rules:

- Prefer the exact payload from a working Orchestrator export, AIS server log, or Postman request.
- Keep navigation actions in one `appstack open` call when the server must preserve form state.
- Use exported QBE and row identifiers, such as `1[18]` or `1.0`, instead of guessed control IDs.
- Inspect form-level errors, not only `sysErrors`.
- Release reservations such as `F00095` when a previous stack flow leaves a business record locked.

## Runtime Rules By Mode

### `JDE`

- Use the bridge layer for server calls.
- Inherit environment from the active session.
- Try to resolve the current user from bridge helpers such as `getUserName()`, `getUserId()`, or `getUserInfo()`.
- Do not show an editable environment selector in the info modal.
- Do not ask the user for credentials inside the embedded page.
- Never call `/v2/tokenrequest/logout` or orchestrator `jde-logout` from an embedded page unless explicitly required and tested.

### `LOCAL`

- Resolve environment from config or URL.
- Persist the chosen environment in the URL when that pattern exists in the project.
- Reauthenticate on `401`, `403`, or `444`.
- Keep `deviceName` in all `DataService`, `FormService`, BSFN, AppStack, and CRUD payloads.
- If a refresh action must test fresh credentials, clear the current token/password and force the credential modal before requesting a new token.

## UI and UX Baseline

- Keep a sticky header with application title, subtitle, `(i)` info button, and connection badge.
- Preserve the canonical `PERSONAL_FORM_PLANTILLA_V0` appearance for cloned pages unless the user explicitly requests a redesign: sticky header, refresh action, context bar, enterprise panels, visible loading/error states, collapsible technical log, and modal layout.
- Show the master record context visibly at the top.
- Keep connection states explicit: `Conectando...`, `Conectado`, `Desconectado`.
- Use the info modal to expose `Version`, `Usuario`, `Modo`, and `Entorno`.
- In `LOCAL`, make environment editable from the info modal.
- For AIS troubleshooting, use the canonical collapsible `Log AIS` block (`log-section`, `log-toggle`, `ais-log`) and include service URL, request JSON, response JSON, status and duration.
- Redact sensitive fields recursively before logging: `password`, `pass`, `pwd`, `token`, `ps_token`.
- In `JDE`, show the inherited environment as read-only and explain that it comes from the session.
- Separate identification data from editable data in main edit modals.
- Prefer assisted inputs for JDE codes such as `AN8`, `PA8`, `CO`, `KCO`, `KCOO`, and UDC-based lists.

## Validation and Packaging

- Run `node -c icons.js`.
- Run `node -c ais-client.js`.
- Run `node -c main.js`.
- Update the visible app version and the `?v=` cache-busting parameters before generating the import ZIP. The import pattern validated against `PERSONAL_FORM_PLANTILLA_V0` versions only `ais-client.js` and `main.js`; keep `stylesheet.css`, `icons.js`, and `e1pagehelper.js` referenced without query string.
- Prefer cache-buster values compatible with proven JDE imports, such as `yyyyMMdd-nn` (`20260515-02`), rather than dotted values such as `20260515.2`.
- Package only the runtime assets unless the user asks for documentation too.
- Generate a flat ZIP with runtime files at the root, not inside a parent folder. The proven import pattern from `PERSONAL_FORM_PLANTILLA_V0` is a normal compressed ZIP containing only runtime assets.
- Name import ZIPs without dots in the version segment, preferably `<PAGE_NAME>_JDE_yyyyMMdd-nn.zip`, and preserve runtime entry order: `home.html`, `e1pagehelper.js`, `ais-client.js`, `main.js`, `icons.js`, `stylesheet.css`.
- Include every referenced image or static asset in the ZIP with the same relative path used by HTML/CSS, preferably under `assets/`.
- Treat `zipstage*` folders as temporary build output, not as a source of truth.

Expected runtime ZIP contents:

- `home.html`
- `e1pagehelper.js`
- `ais-client.js`
- `main.js`
- `icons.js`
- `stylesheet.css`
- `assets/*` when referenced by HTML/CSS

## Common Failure Patterns

- Losing `deviceName` in `LOCAL` and getting `HTTP 444`.
- Reading `DataService` objects without `val()`.
- Applying `val()` again to values already normalized from `parseFormServiceGrid()`.
- Guessing AIS aliases instead of preserving validated control IDs.
- Letting UI components call AIS directly instead of going through the client layer.
- Allowing environment edits in `JDE`.
- Hiding or removing the `(i)` modal because it looks secondary.
- Changing `e1pagehelper.js` to fix issues that actually belong in the page code.
- Diagnosing session-expired-on-close only in JavaScript without checking the JDE application/container definition.
- Shipping an image path that works locally but is missing or differently located in the import ZIP.

## Reference

Read [references/jde-externalforms-reference.md](references/jde-externalforms-reference.md) when you need detailed request shapes, AppStack examples, UDC patterns, user-list queries, close behavior, reservation cleanup, account display, or packaging rules grounded in consolidated project lessons.
