# JDE Integrated External Forms

Use this reference when creating or reviewing E1 Pages that run as JD Edwards External Forms or Personal Forms.

## Template

Prefer the local starter template when present:

```text
e1pages/templates/jde-integrated-external-form/
```

It includes:

- `home.html`
- `stylesheet.css`
- `icons.js`
- `main.js`
- `ais-client.js`
- `e1pagehelper.js`
- `README.md`

## Required Behavior

- Support both `JDE` and `LOCAL`.
- Detect JDE with `FISTRUCT` or bridge helpers.
- Read the master parameter from `FISTRUCT[0].value` in JDE unless the project documents another contract.
- Authenticate with AIS only in LOCAL.
- Include `deviceName` in LOCAL AIS calls.
- Do not send manual `token` or `deviceName` through the JDE bridge.
- Show an `(i)` modal with version, user, mode, and environment.
- Allow environment switching only in LOCAL.

## Data Access

Load `e1pages/guidelines/jde-data-access.md` for details when the task touches:

- `DataService`
- `FormService`
- `AppStack`
- grid parsing
- `rowIndex`
- cache or fresh reads

Core rules:

- Read `DataService` values with `val()`.
- Do not apply `val()` to rows already normalized by `parseFormServiceGrid()`.
- Treat `rowIndex` as transient.
- Preserve validated control IDs from working AIS payloads or exports.

## UX

Load `e1pages/guidelines/jde-external-form-ux.md` when building UI.

Core rules:

- Keep the master context visible in a sticky header.
- Show JDE codes with descriptions when possible.
- Separate readonly identification from editable business fields.
- Use assisted inputs for `AN8`, `PA8`, `CO`, `KCO`, and `KCOO` when applicable.
- Include loading, empty, error, saving, saved, and no-change states.

## Packaging

Use `docs/checklist-e1page-integrada-jde.md` before delivery.

Expected runtime ZIP:

```text
home.html
e1pagehelper.js
ais-client.js
main.js
icons.js
stylesheet.css
assets/* when referenced
```

Before packaging:

- Update visible app version.
- Update `?v=` cache-busting parameters.
- Run JavaScript syntax checks.
- Confirm no credentials, real URLs, tokens, or personal data are present.
