# AIS And Orchestrator Integration

## Principles

- Do not expose credentials in an E1 Page.
- Do not hardcode real AIS URLs, server names, tokens, or session identifiers.
- Prefer EnterpriseOne session/context mechanisms when the page runs inside EnterpriseOne.
- Keep environment-specific connection details outside source code or in non-sensitive placeholders.
- Validate payloads before sending them.
- Treat HTTP, AIS/session, transport, and functional orchestration errors separately.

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
