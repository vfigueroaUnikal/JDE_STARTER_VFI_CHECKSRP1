# Changelog

Todos los cambios relevantes de este starter se documentan en este archivo.

## [0.1.1] - 2026-05-14

### AÃ±adido

- Ejemplo `e1pages/examples/personal-form-plantilla-v0/` para clonar E1 Pages con la apariencia de `PERSONAL_FORM_PLANTILLA_V0`.
- Skill `jde-e1pages` en `.agents/skills/` para uso repo/equipo sin depender de la instalacion Personal.
- Plugin corporativo `plugins/qualita-jde-e1pages/` y marketplace `.agents/plugins/marketplace.json`.
- Guia `docs/guia-plugin-corporativo-codex.md` para publicar, instalar y permitir el plugin desde administracion del workspace.
- Script `scripts/sync-corporate-plugin.ps1` para sincronizar la skill fuente dentro del plugin.

### Cambiado

- Skills, prompts y documentacion de E1 Pages apuntan a `personal-form-plantilla-v0` como base visual por defecto para Personal Forms y External Forms.
- `scripts/install-skills.ps1` admite `-RepoScope` para sincronizar skills a `.agents/skills/`.

## [0.1.0] - 2026-05-07

### AÃ±adido

- Estructura inicial para proyectos JD Edwards EnterpriseOne.
- Plantillas Groovy para Orchestrator Studio.
- Plantillas E1 Pages con HTML, CSS y JavaScript vanilla.
- GuÃ­as de orquestaciones, UX/UI, seguridad e integraciÃ³n JDE.
- Prompts reutilizables para Codex.
- Checklists de desarrollo y paso a producciÃ³n.
