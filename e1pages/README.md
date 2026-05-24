# E1 Pages

Plantillas, ejemplos y snippets para crear E1 Pages de JD Edwards EnterpriseOne con HTML, CSS y JavaScript vanilla.

## Plantilla visual por defecto

Para nuevas E1 Pages integradas en JD Edwards como Personal Form o External Form, clonar por defecto:

```text
e1pages/examples/personal-form-plantilla-v0/
```

Este ejemplo conserva el aspecto de `PERSONAL_FORM_PLANTILLA_V0`: cabecera sticky con titulo, subtitulo, boton `(i)`, accion de recarga, badge de conexion, barra de contexto maestro, paneles sobrios, estados de carga/error y modales funcionales. Al clonar, mantener esa estructura visual y sustituir solo textos, contrato funcional, llamadas AIS/orquestaciones y contenido del area funcional.

## Reglas

- Sin frameworks externos.
- No incluir credenciales ni endpoints reales.
- Preparar estados de carga, error y Ã©xito.
- Mantener diseÃ±o responsive y empresarial.
- Separar funciones de configuraciÃ³n, validaciÃ³n, llamadas y renderizado.

## Plantillas disponibles

- `basic-page`: pÃ¡gina sencilla con cabecera, card principal, acciÃ³n y mensajes.
- `dashboard-page`: KPIs, filtros y tabla.
- `orchestration-widget-page`: widget preparado para llamar a una orquestaciÃ³n.
- `jde-integrated-external-form`: base tecnica para External Form / Personal Form con ejecuciÃ³n dual `JDE` y `LOCAL`, cliente AIS, modal `(i)` y empaquetado para JDE.

## Ejemplos disponibles

- `examples/personal-form-plantilla-v0`: E1 Page de ejemplo lista para clonar, con la apariencia canonica de `PERSONAL_FORM_PLANTILLA_V0`.

## GuÃ­as disponibles

- `guidelines/ais-dual-mode.md`: patrÃ³n AIS para ejecuciÃ³n dual `JDE` / `LOCAL`.
- `guidelines/jde-data-access.md`: uso de `DataService`, `FormService`, `AppStack`, `val()` y grids.
- `guidelines/jde-external-form-ux.md`: UX/UI para External Forms embebidos en JD Edwards.
