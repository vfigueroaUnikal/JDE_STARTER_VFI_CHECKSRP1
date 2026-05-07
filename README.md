# JDE Starter

Repositorio base reutilizable para proyectos de JD Edwards EnterpriseOne que combinan Orchestrator Studio, scripts Groovy, AIS Server y E1 Pages en HTML, CSS y JavaScript vanilla.

## Objetivo

Este starter acelera el arranque de nuevos desarrollos JDE con una estructura clara, plantillas listas para adaptar, documentaciÃ³n tÃ©cnica y funcional, prompts reutilizables para Codex y una base Git limpia.

## Estructura del proyecto

- `prompts/`: instrucciones reutilizables para pedir a Codex creaciÃ³n, revisiÃ³n e integraciÃ³n de componentes JDE.
- `groovy/`: plantillas, utilidades y ejemplos para scripts Groovy de Orchestrator Studio.
- `orchestrations/`: guÃ­as para naming, patrones y tratamiento de errores en orquestaciones.
- `e1pages/`: plantillas de E1 Pages, snippets de integraciÃ³n AIS y guÃ­as UX/UI.
- `docs/`: checklists y guÃ­as de estÃ¡ndares, paso a producciÃ³n y uso de Codex.
- `tests/`: payloads de ejemplo y documentaciÃ³n para pruebas manuales o semiautomatizadas.
- `codex-skills/`: skills de Codex versionadas para uso compartido por el equipo.
- `scripts/`: utilidades del starter, incluyendo instalaciÃ³n de skills.

## CÃ³mo usarlo en un nuevo proyecto JDE

1. Copia este repositorio como base del nuevo proyecto.
2. Ajusta `AGENTS.md` con las reglas especÃ­ficas del cliente, entorno y mÃ³dulo JDE.
3. Selecciona una plantilla de `e1pages/templates/` o `groovy/templates/`.
4. Sustituye nombres, campos y orquestaciones de ejemplo por identificadores reales.
5. MantÃ©n credenciales, URLs sensibles y tokens fuera del repositorio.
6. Documenta decisiones funcionales y tÃ©cnicas en `docs/`.

Para E1 Pages integradas en JD Edwards como External Form o Personal Form, usa `e1pages/templates/jde-integrated-external-form/` y revisa `docs/checklist-e1page-integrada-jde.md`.

## Skills de Codex para el equipo

Este repositorio versiona skills reutilizables en `codex-skills/`.

Para instalarlas o actualizarlas en el entorno local de Codex:

```powershell
.\scripts\install-skills.ps1
```

Para ver las skills disponibles:

```powershell
.\scripts\install-skills.ps1 -List
```

Consulta `docs/guia-inicio-proyecto-equipo.md` para el proceso completo de arranque de un nuevo proyecto y actualizaciÃ³n de skills.

## CÃ³mo aÃ±adir nuevas plantillas

1. Crea una carpeta descriptiva dentro de `groovy/templates/`, `e1pages/templates/` u otra secciÃ³n equivalente.
2. Incluye un `README.md` si la plantilla requiere contexto adicional.
3. Evita dependencias externas salvo aprobaciÃ³n explÃ­cita.
4. AÃ±ade ejemplos seguros, sin datos reales de producciÃ³n.
5. Actualiza este README y el changelog.

## Flujo recomendado con Codex en Visual Studio Code

1. Abre el repositorio en VS Code.
2. Describe el objetivo funcional y el contexto JDE: aplicaciÃ³n, versiÃ³n, orquestaciÃ³n, tablas, formularios y restricciones.
3. Usa los prompts de `prompts/` como punto de partida.
4. Pide cambios pequeÃ±os y revisables.
5. Solicita revisiÃ³n de seguridad, validaciÃ³n de inputs, gestiÃ³n de errores y compatibilidad con AIS/E1 Pages.
6. Antes de entregar, pide a Codex que ejecute el checklist de `docs/checklist-desarrollo.md`.

## Flujo Git recomendado

```bash
git checkout main
git pull
git checkout -b feature/nombre-corto
git add .
git commit -m "Describe el cambio funcional"
git push -u origin feature/nombre-corto
```

Usa commits pequeÃ±os, mensajes claros y ramas por funcionalidad o correcciÃ³n. No subas credenciales, logs con datos sensibles ni payloads reales de clientes.
