# JDE ExternalForms Reference

## Purpose

Use this reference when building or reviewing classic pages that must talk to JD Edwards through AIS and still behave correctly both embedded in JDE and in LOCAL development mode.

## Project-Style Baseline

- Stack: `HTML + CSS + Vanilla JavaScript`
- No frameworks
- No bundlers
- AIS integration centralized in `ais-client.js`
- UI logic centralized in `main.js`
- Page structure in `home.html`
- JDE bridge isolated in `e1pagehelper.js`

## Mandatory Runtime Contract

### Mode Detection

Use this baseline detection:

```js
if (typeof FISTRUCT !== 'undefined' && FISTRUCT !== null) {
  // JDE
} else {
  // LOCAL
}
```

Reinforce with bridge helpers only when present. Do not replace the basic contract without a reason.

### Master Parameter

In `JDE`:

- Read the master parameter from `FISTRUCT[0].value`.
- Do not hardcode production identifiers.
- For multi-value interconnects, prefer named metadata (`id`, `name`, `description`, alias) and use positional order only as a documented fallback.
- Document the exact order in the project README, `AGENTS.md`, or project notes.

In `LOCAL`:

- Accept a query parameter such as `?AN8=...`, `?PYID=...`, or another documented key.
- Keep a fallback constant for development only if the project uses one.

### User And Environment

In `JDE`:

- Treat user and environment as inherited session data.
- Attempt `getUserName()`.
- Fallback to `getUserId()` or `getUserInfo()`.
- Keep environment read-only in the info modal.
- Do not call AIS logout endpoints from an embedded page. Authentication and logout are owned by the EnterpriseOne session.

In `LOCAL`:

- Authenticate with `tokenrequest`.
- Preserve `deviceName`.
- Allow environment switching in the info modal.
- Reflect environment changes in the URL when that convention exists.

## AIS Reading Rules

### Endpoints And Diagnostics

- In `LOCAL`, the AIS base URL is the REST root and must include `/jderest`, for example `https://ais.example.com/jderest`; append endpoints as `/v2/tokenrequest`, `/v2/dataservice`, `/v2/formservice`, etc.
- In `JDE`, do not construct the REST host manually; call the bridge helper such as `callAISServiceV2` and log it as a session bridge service when diagnostics are needed.
- For troubleshooting, use the canonical collapsible `Log AIS` view: `log-section`, `log-toggle`, `ais-log`, chevron right/down, dark preformatted block.
- Each AIS log entry should include URL/service, request JSON, response JSON, status, HTTP status when available, duration, and message.
- Redact sensitive fields recursively before logging: `password`, `pass`, `pwd`, `token`, `ps_token`.
- When a local refresh must validate fresh credentials, clear current token/password and force the credential modal before calling `/v2/tokenrequest` again.

### `DataService`

Always read values through a helper such as:

```js
function val(v) {
  if (v == null) return '';
  if (typeof v === 'object' && 'value' in v) return v.value;
  return v;
}
```

Use this for table or view reads such as:

- `F0101`
- `F0116`
- `F0010`
- `F0005`
- `F0092` / `V0092A`
- `F0401`
- `F0401T`
- `F03B13`
- `F0901`
- `F00095`

Control ID rules:

- Preserve exact working `returnControlIDs` and condition `controlId` values from Postman, Orchestrator exports, or AIS logs.
- For normal table reads, prefer data item names without duplicating the table prefix in the alias. Use `F0101.AN8`, not `F0101.ABAN8`; use `F0101.AC01`, not `F0101.ABAC01`.
- For views or validated special cases, keep fully qualified identifiers exactly as shown by the working request, such as `F0092.USER`, `F0092.AN8`, `V0092A.UGRP`, `V0092A.USER`, `F0010.CO`, or `F0010.NAME`.

### `F0010` Company Descriptions

When a working payload uses fully qualified table IDs, preserve them:

```json
{
  "targetName": "F0010",
  "targetType": "table",
  "dataServiceType": "BROWSE",
  "maxPageSize": "10",
  "returnControlIDs": "F0010.CO|F0010.NAME",
  "query": {
    "autoFind": true,
    "condition": [{
      "controlId": "F0010.CO",
      "operator": "EQUAL",
      "value": [{ "content": "<KCO>", "specialValueId": "LITERAL" }]
    }]
  }
}
```

Notes:

- Use `F0010.CO` in the condition when this is the validated request.
- Use `F0010.NAME` for the company description when the business asks for the `NAME` field.
- Read returned values through `val()` because this is `DataService`.

### Default JDE User-List Query

For projects whose main screen must show configured JDE users, use this validated `DataService` pattern as the first option:

```json
{
  "targetName": "V0092A",
  "targetType": "view",
  "dataServiceType": "BROWSE",
  "outputType": "GRID_DATA",
  "findOnEntry": "true",
  "maxPageSize": "No Max",
  "allowCache": false,
  "forceUpdate": true,
  "returnControlIDs": "F0092.USER|F0092.AN8",
  "query": {
    "autoFind": true,
    "condition": [{
      "controlId": "V0092A.UGRP",
      "operator": "NOT_EQUAL",
      "value": [{ "content": "*GROUP", "specialValueId": "LITERAL" }]
    }],
    "matchType": "MATCH_ALL"
  },
  "aggregation": {
    "orderBy": [{ "column": "V0092A.USER", "direction": "ASC" }]
  }
}
```

Field mapping validated for this pattern:

- `F0092.USER` -> user id
- `F0092.AN8` -> address number

Implementation notes:

- Keep fully qualified identifiers exactly as shown; do not shorten them.
- If the UI needs readable names, enrich the rows later from `F0101` using `AN8`.

### UDC Descriptions Through BSFN `GetUDC`

When a screen needs a UDC description and `SY`, `RT`, and `KY` are known, use BSFN `GetUDC` as the preferred pattern.

Request shape:

```json
{
  "name": "GetUDC",
  "isAsync": false,
  "inParams": [
    { "id": 6, "value": "S" },
    { "id": 2, "value": "<SY>" },
    { "id": 3, "value": "<RT>" },
    { "id": 4, "value": "<KY>" }
  ]
}
```

Input IDs:

- `6`: language from the connected user profile. Use `S` for Spanish when confirmed by the project.
- `2`: system code, `SY`
- `3`: record type, `RT`
- `4`: key/code, `KY`

Output IDs:

- `7`: description 1
- `8`: description 2

Rendering rule:

- If only description 1 exists, show `KY - description 1`.
- If both descriptions exist, show `KY - description 1 - description 2`.
- If neither description exists, show `KY` and log the BSFN response for diagnosis, with sensitive fields redacted.

## FormService Rules

### Grid Parsing

If rows already come from a parser such as `parseFormServiceGrid()`, treat them as normalized flat values.

Do not do this:

```js
val(parsedRow.SomeColumn)
```

Prefer this:

```js
parsedRow.SomeColumn
```

### Edit Flows

Base sequence:

1. Open form.
2. Apply QBE or header values.
3. Run `Find`.
4. Resolve `rowIndex`.
5. Execute row or control actions.
6. Confirm save.
7. Reload and verify.

Do not treat `rowIndex` as a persistent identifier.

## AppStack Navigation Flows

Use `AppStack` when a grid or value is only available after real JDE form navigation. A common case is:

1. Open a Work With form.
2. Set a QBE value.
3. Run Find.
4. Select the first row.
5. Press a navigation button such as Select.
6. Read controls or a grid returned by the destination form.

Validated pattern:

```json
{
  "formName": "PXXXX_WXXXXA",
  "version": "ZJDE0001",
  "action": "open",
  "outputType": "VERSION2",
  "formRequest": {
    "maxPageSize": "5",
    "returnControlIDs": "<controls>",
    "formActions": [
      { "command": "SetQBEValue", "controlID": "1[18]", "value": "<KEY>" },
      { "command": "DoAction", "controlID": "15" },
      { "command": "SelectRow", "controlID": "1.0" },
      { "command": "DoAction", "controlID": "14" }
    ],
    "formName": "PXXXX_WXXXXA",
    "version": "ZJDE0001",
    "formServiceAction": "R",
    "bypassFormServiceEREvent": true
  }
}
```

Rules:

- Use the exact control forms from a working export/log. In AppStack QBE, `1[18]` may work where `1.18` does not.
- Keep `SetQBEValue`, `Find`, `SelectRow`, and navigation `DoAction` in the same AppStack request if that is how the successful payload works.
- Use the exported `returnControlIDs` for destination data. Do not guess destination grid columns when a service request export provides them.
- If an Orchestrator export and a server AIS log disagree with a hand-written payload, trust the working export/log.
- Enable request/response logging while proving the flow, but redact credentials and tokens.

### P0004A UDC Grid Via AppStack

For `P0004A_W0004AA`, a validated `appstack open` pattern for UDC grids is:

```json
{
  "formName": "P0004A_W0004AA",
  "version": "ZJDE0001",
  "action": "open",
  "outputType": "VERSION2",
  "formRequest": {
    "maxPageSize": "100",
    "returnControlIDs": "1[10,11]",
    "formActions": [
      { "command": "SetControlValue", "controlID": "16", "value": "<SY>" },
      { "command": "SetControlValue", "controlID": "18", "value": "<RT>" },
      { "command": "DoAction", "controlID": "22" }
    ],
    "formName": "P0004A_W0004AA",
    "version": "ZJDE0001",
    "formServiceAction": "R",
    "bypassFormServiceEREvent": true
  },
  "stackId": 0,
  "stateId": 0
}
```

Read rows from `fs_P0004A_W0004AA.data.gridData.rowset`. The validated output keys are lowercase and JavaScript property access is case-sensitive:

- Code: `z_KY_10.value`
- Description: `z_DL01_11.value`

Do not normalize these to uppercase keys such as `Z_KY_10` unless you also keep the lowercase keys as the primary lookup. If the prompt says `SY = 01` and `RT = 02`, set control `16` to `01` and control `18` to `02`.

### AppStack Execute

When executing after an `AppStack` open:

- Use the window OID in `actionRequest.formOID`, for example `WXXXXD`, rather than the full `PXXXX_WXXXXD` form name when the working payload does so.
- Keep `stackId`, `stateId`, and `rid` from the previous response.
- Preserve working values such as `outputType: "VERSION2"` and `stopOnWarning: "false"` if validated.
- Inspect top-level status and form-level errors before continuing to the next action.

Generic execute shape:

```json
{
  "action": "execute",
  "outputType": "VERSION2",
  "aliasNaming": true,
  "actionRequest": {
    "formOID": "WXXXXD",
    "returnControlIDs": "-1|1",
    "formActions": [{ "command": "DoAction", "controlID": "<ACTION>" }],
    "stopOnWarning": "false",
    "excludeSummaryRow": false,
    "outputType": "VERSION2",
    "bypassFormServiceEREvent": true
  },
  "stackId": "<from previous response>",
  "stateId": "<from previous response>",
  "rid": "<from previous response>",
  "dataRequestNext": false,
  "byPassRender": false
}
```

Debugging rules:

- Always inspect form-level errors, not only `sysErrors`.
- Treat top-level `status: "ERROR"` or any `fs_*.errors` entries as hard errors.
- A business error attached to a control is not a transport problem.
- `Failed to fetch` in browser LOCAL can be a transport, CORS, or session symptom; compare with a Node/Postman AIS run and inspect whether the previous call left the stack in an error form.
- Values that must come from JDE context or business rules should be readonly in the UI.

## Reservation Cleanup With `F00095`

Use this pattern before update flows if a previous `AppStack` navigation leaves a reservation.

Check reservation:

```json
{
  "targetName": "F00095",
  "targetType": "table",
  "dataServiceType": "BROWSE",
  "returnControlIDs": "F00095.OBNM|F00095.GENKEY|F00095.USER|F00095.PID|F00095.UPMJ|F00095.JOBN",
  "query": {
    "condition": [
      { "controlId": "F00095.OBNM", "operator": "EQUAL", "value": [{ "content": "<OBJECT>", "specialValueId": "LITERAL" }] },
      { "controlId": "F00095.GENKEY", "operator": "EQUAL", "value": [{ "content": "<BUSINESS_KEY>", "specialValueId": "LITERAL" }] },
      { "controlId": "F00095.PID", "operator": "EQUAL", "value": [{ "content": "<APPLICATION>", "specialValueId": "LITERAL" }] },
      { "controlId": "F00095.USER", "operator": "EQUAL", "value": [{ "content": "<USER>", "specialValueId": "LITERAL" }] }
    ]
  }
}
```

Delete reservation with `P00095_W00095A`:

```json
{
  "action": "open",
  "formName": "P00095_W00095A",
  "version": "ZJDE0001",
  "outputType": "VERSION2",
  "aliasNaming": true,
  "returnFromAllForms": false,
  "formRequest": {
    "formName": "P00095_W00095A",
    "version": "ZJDE0001",
    "formServiceAction": "R",
    "maxPageSize": "5",
    "returnControlIDs": "-1|1",
    "formActions": [
      { "command": "SetQBEValue", "controlID": "1[40]", "value": "<BUSINESS_KEY>" },
      { "command": "SetQBEValue", "controlID": "1[41]", "value": "<APPLICATION>" },
      { "command": "SetQBEValue", "controlID": "1[33]", "value": "<USER>" },
      { "command": "DoAction", "controlID": "15" },
      { "command": "SelectRow", "controlID": "1.0" },
      { "command": "DoAction", "controlID": "36" }
    ],
    "outputType": "VERSION2",
    "bypassFormServiceEREvent": true
  }
}
```

Avoid cached `F00095` reads when verifying release; pass cache-disabling flags if the local AIS client supports them.

## Account Display From GLBA

If the UI needs the account associated with a business record:

1. Read the AID from the source table, for example `F03B13.GLBA`.
2. Read `F0901` by `F0901.AID=<AID>`.
3. Display the account in business-readable format.

Example account read:

```json
{
  "targetName": "F0901",
  "targetType": "table",
  "dataServiceType": "BROWSE",
  "returnControlIDs": "F0901.AID|F0901.MCU|F0901.OBJ|F0901.SUB|F0901.DL01",
  "query": {
    "condition": [{
      "controlId": "F0901.AID",
      "operator": "EQUAL",
      "value": [{ "content": "<AID>", "specialValueId": "LITERAL" }]
    }]
  }
}
```

Display as:

```js
`${row.MCU.trim()}.${row.OBJ}.${row.SUB} (${row.DL01})`
```

Do not source this from a form response unless a working response proves the field exists there.

## UI Contract

### Header

Keep:

- app title
- functional subtitle
- `(i)` icon
- connection badge
- active master context

### `(i)` Info Modal

Show at least:

- `Version`
- `Usuario`
- `Modo`
- `Entorno`

Behavior:

- `LOCAL`: editable environment selector
- `JDE`: inherited environment shown as non-editable

The `(i)` button must remain recognizable even if the SVG icon does not render.

### Main Edit Modal

Keep this separation:

1. Identification.
2. Optional help text.
3. Editable business data.

Use readonly fields for values that come from JDE context, are key fields, or are unsafe to mutate.

## Recommended Helpers

Add assisted inputs when the user would otherwise have to guess JDE codes:

- `AN8` or `PA8` autocomplete
- company autocomplete for `CO`, `KCO`, `KCOO`
- UDC-backed selects with `CODIGO - Descripcion`

If a description exists in a master or UDC table, avoid hardcoding labels in the UI.

## Connection And Reload Behavior

Initialization pattern:

```text
init()
  -> detect mode
  -> resolve master parameter
  -> resolve environment
  -> resolve user
  -> authenticate if LOCAL
  -> load catalogs
  -> load master context
  -> load business data
  -> render
```

After save, delete, or environment change:

- reload from server
- prefer fresh reads
- verify that the expected change is visible

## Closing External Forms

Do not treat close/return as normal browser navigation.

Avoid:

- `window.top.history.back()`
- relaunching the caller application to simulate a return
- calling `/v2/tokenrequest/logout` or `jde-logout` in mode `JDE`

If closing returns visually to the caller and then the session expires, compare with another healthy External Form launched from the same Row menu before changing JavaScript again. A correct ZIP can still fail if the JDE application/container definition is corrupt or inconsistent.

## Common Risks

- `HTTP 444` because `deviceName` disappeared in `LOCAL`.
- user confusion because the master context is not visible.
- support friction because version, mode, or environment are hidden.
- broken JDE behavior because the page started bypassing the bridge.
- false empty data because `DataService` values were not read with `val()`.
- malformed rendering because the same grid value was normalized twice.
- broken images in JDE because an asset was referenced locally but not included in the ZIP.
- session-expired-on-close diagnosed only in JavaScript while the JDE application/container definition was the real problem.

## Packaging Checklist

Before generating the classic-page ZIP:

1. Update the app version in code.
2. Update the `?v=` parameters in `home.html` for `ais-client.js` and `main.js` only.
3. Validate JavaScript syntax.
4. Confirm `JDE` still reads environment and user from session.
5. Confirm the environment selector only appears in `LOCAL`.
6. Confirm every referenced image/static asset exists in the ZIP with the same relative path.
7. Package the runtime files:

- `home.html`
- `e1pagehelper.js`
- `ais-client.js`
- `main.js`
- `icons.js`
- `stylesheet.css`
- `assets/*` when referenced

JDE import compatibility rules validated against `PERSONAL_FORM_PLANTILLA_V0`:

- Keep `stylesheet.css`, `icons.js`, and `e1pagehelper.js` referenced without `?v=...`.
- Use cache-busters like `20260515-02`, not dotted values such as `20260515.2`.
- Use ZIP names without dots in the version segment, preferably `<PAGE_NAME>_JDE_yyyyMMdd-nn.zip`.
- The ZIP must be flat: files at the root, no enclosing project folder.
- Preserve this entry order when creating the archive: `home.html`, `e1pagehelper.js`, `ais-client.js`, `main.js`, `icons.js`, `stylesheet.css`, then `assets/*` if present.
- Include runtime assets only unless a project specifically requires docs in the package.
- A known-good ZIP shape is the normal compressed archive produced from a staging folder containing only the runtime files above.

Treat `zipstage*` folders as temporary build output. Keep one known-good ZIP as the recovery baseline.
