# E1 Pages

Plantillas y snippets para crear E1 Pages de JD Edwards EnterpriseOne con HTML, CSS y JavaScript vanilla.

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
- `jde-integrated-external-form`: External Form / Personal Form con ejecuciÃ³n dual `JDE` y `LOCAL`, cliente AIS, modal `(i)` y empaquetado para JDE.

## GuÃ­as disponibles

- `guidelines/ais-dual-mode.md`: patrÃ³n AIS para ejecuciÃ³n dual `JDE` / `LOCAL`.
- `guidelines/jde-data-access.md`: uso de `DataService`, `FormService`, `AppStack`, `val()` y grids.
- `guidelines/jde-external-form-ux.md`: UX/UI para External Forms embebidos en JD Edwards.
