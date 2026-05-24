# E1 Page Workflow

## Create Or Restructure

1. Clarify the functional goal, target user, data to show, actions, and related orchestration names. If details are missing, make safe assumptions and document them.
2. Start from the closest local template when available:
   - `e1pages/templates/basic-page`
   - `e1pages/templates/dashboard-page`
   - `e1pages/templates/orchestration-widget-page`
3. Keep files simple: `index.html`, `styles.css`, `script.js`.
4. Build the interface around the user's operational workflow, not around a marketing landing page.
5. Include states for loading, success, empty, error, and validation feedback.
6. Keep text concise and business-oriented.

## HTML

- Use semantic elements: `header`, `main`, `section`, `form`, `table`, `button`, `label`.
- Associate labels with inputs.
- Use buttons for actions, not clickable divs.
- Include live regions or clear status containers for async results.
- Keep sensitive configuration out of HTML attributes.

## CSS

- Use responsive layouts with readable tables and forms.
- Prefer restrained colors with clear meaning: success, warning, error, information.
- Avoid decorative-heavy UI. EnterpriseOne pages should be quick to scan.
- Ensure text fits in buttons, table cells, filter rows, and compact panels.
- Maintain keyboard-visible focus states.

## JavaScript

Prefer this structure:

```javascript
const CONFIG = {
  orchestrationName: 'ORCH_MODULE_ACTION_OBJECT',
  timeoutMs: 30000
};

function initPage() {}
function bindEvents() {}
function readFilters() {}
function validateInputs(values) {}
function buildPayload(values) {}
async function callOrchestration(payload) {}
function normalizeResponse(response) {}
function renderData(data) {}
function renderEmpty() {}
function showError(message, details) {}
function setLoading(isLoading) {}
```

Rules:

- Keep validation separate from payload construction.
- Keep remote calls separate from rendering.
- Mask sensitive values before display or logging.
- Avoid browser APIs that are unlikely to be supported in locked-down enterprise browsers unless the repo already uses them.

## Assumptions To Document

- Orchestration name.
- Input contract.
- Output contract.
- Whether execution happens embedded inside EnterpriseOne or as a standalone local prototype.
- Required roles or permissions, without naming real users.
