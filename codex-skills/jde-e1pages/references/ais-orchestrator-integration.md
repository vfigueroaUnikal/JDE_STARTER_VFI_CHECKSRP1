# AIS And Orchestrator Integration

## Principles

- Do not expose credentials in an E1 Page.
- Do not hardcode real AIS URLs, server names, tokens, or session identifiers.
- Prefer EnterpriseOne session/context mechanisms when the page runs inside EnterpriseOne.
- Keep environment-specific connection details outside source code or in non-sensitive placeholders.
- Validate payloads before sending them.
- Treat HTTP, AIS/session, transport, and functional orchestration errors separately.
- For LOCAL AIS REST calls, configure the base URL with `/jderest` included, then append `/v2/...` endpoints.
- For diagnostics, log URL/service, request JSON, response JSON, status, duration, and message, with sensitive fields redacted recursively.

## AIS Endpoint Shape

Use this shape in local clients:

```javascript
const CONFIG = {
  aisBaseUrlLocal: 'https://ais.example.com/jderest'
};

fetch(CONFIG.aisBaseUrlLocal + '/v2/dataservice', { method: 'POST' });
```

Do not configure only `https://ais.example.com`; that produces invalid `/v2/...` URLs. Inside EnterpriseOne, use the JDE bridge instead of manually building the AIS host.

## Diagnostic Log

When an E1 Page needs AIS troubleshooting, prefer the canonical collapsible viewer:

```html
<div class="log-section">
  <button type="button" class="log-toggle">Log AIS <span id="log-arrow"></span></button>
  <pre id="ais-log" class="ais-log" style="display:none;"></pre>
</div>
```

Each entry should show the service URL or bridge call, JSON sent, JSON returned, status, HTTP status when available, duration, and message. Mask `password`, `pass`, `pwd`, `token`, and `ps_token` before writing to UI or console.

## P0004A UDC AppStack Pattern

When an E1 Page must display UDC values from `P0004A_W0004AA`, prefer the exact validated `appstack open` request instead of inventing a `DataService` replacement:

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

Read the response from `fs_P0004A_W0004AA.data.gridData.rowset`. Use lowercase AIS keys first: `z_KY_10.value` for the code and `z_DL01_11.value` for the description. JavaScript keys are case-sensitive, so `Z_KY_10` does not match `z_KY_10`. For `SY = 01` and `RT = 02`, set controls `16` and `18` to those values respectively.

## Suggested Function Boundaries

```javascript
function buildPayload(values) {
  return {
    company: values.company,
    documentNumber: values.documentNumber
  };
}

async function callOrchestration(payload) {
  const response = await fetch(CONFIG.orchestrationEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

function normalizeOrchestrationResult(result) {
  return {
    success: Boolean(result.success),
    message: result.message || '',
    errors: Array.isArray(result.errors) ? result.errors : [],
    data: result.data || null
  };
}
```

Adapt this shape to the repository snippets, especially `e1pages/snippets/call-orchestration.js` and `e1pages/snippets/handle-errors.js` when present.

## Error Categories

- Validation error: user input is missing or malformed.
- HTTP error: non-2xx response or network failure.
- AIS/session error: authentication/session/context problem.
- Functional error: orchestration completed but returned `success: false` or business errors.
- Unexpected error: parsing failure, schema mismatch, or unhandled exception.

Show actionable text to the user. Keep developer details available only when they are non-sensitive.

## Contracts

For every integration, document:

- Orchestration name, for example `ORCH_INV_VALIDATE_STOCK`.
- Input fields, required flags, and basic type expectations.
- Output fields and empty-state behavior.
- Business error format.
- Traceability identifier, if used.

Use fictitious values in examples.
