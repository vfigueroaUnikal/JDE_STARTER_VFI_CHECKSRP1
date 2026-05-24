# E1 Page Review Checklist

Use this checklist for code reviews, hardening passes, and final delivery.

## Security

- No credentials, tokens, internal hostnames, real URLs, or personal data.
- No sensitive data logged or displayed unnecessarily.
- Inputs are validated before AIS or orchestration calls.
- Error details do not leak secrets.
- Configuration placeholders are clearly non-sensitive.

## Architecture

- HTML, CSS, and JavaScript are separated.
- No external frameworks or dependencies unless explicitly requested.
- Configuration, validation, payload building, remote call, normalization, and rendering are separate.
- Function names are clear and verb-led.
- Files and folders follow repo naming conventions.

## UX/UI

- Loading, success, empty, validation-error, and technical-error states exist.
- Main actions are visible and keyboard accessible.
- Labels, focus states, and status messages are accessible.
- Tables and filters remain readable on smaller screens.
- Messages are actionable for business users.

## JDE Integration

- Orchestration name is documented.
- Input and output contracts are documented or obvious from code.
- HTTP errors, AIS/session errors, and functional errors are handled distinctly.
- The page can run embedded in EnterpriseOne or clearly states required adaptation.
- Traceability uses non-sensitive functional identifiers.

## Final Checks

- Run available tests or at least inspect in a browser when practical.
- Confirm Git shows only expected changes.
- Mention assumptions and placeholders in the final response.
