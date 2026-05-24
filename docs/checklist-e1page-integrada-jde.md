# Checklist E1 Page Integrada En JDE

Usar antes de entregar una E1 Page, Personal Form o External Form embebida en JD Edwards.

## Arranque

- La pagina detecta `JDE` y `LOCAL`.
- En `JDE`, lee el parametro maestro desde `FISTRUCT` o contrato documentado.
- En `LOCAL`, acepta query string o fallback ficticio.
- No hay valores productivos hardcodeados.
- El usuario JDE se intenta resolver desde el bridge.

## AIS

- `tokenrequest` se usa solo en `LOCAL`.
- `deviceName` se envia solo en `LOCAL`.
- En `JDE`, las llamadas pasan por el bridge.
- `DataService` se lee con `val()`.
- `FormService` no doble-normaliza grids ya parseados.
- `rowIndex` no se usa como clave funcional.
- Los IDs de forms, grids, QBE y botones estan documentados.

## UX

- Si parte de una Personal Form o External Form, conserva el aspecto de `PERSONAL_FORM_PLANTILLA_V0` usando `e1pages/examples/personal-form-plantilla-v0/` como referencia canonica.
- La cabecera muestra contexto maestro.
- El boton `(i)` es visible.
- El modal `(i)` muestra version, usuario, modo y entorno.
- El entorno solo es editable en `LOCAL`.
- Las claves aparecen separadas de campos editables.
- Los codigos JDE tienen descripcion o ayuda visual cuando aplique.
- Hay estados de carga, vacio y error.

## Seguridad

- No hay credenciales ni tokens en Git.
- No hay URLs sensibles ni nombres reales de servidores.
- Los logs enmascaran datos sensibles.
- Los ejemplos usan datos ficticios.

## Validacion Tecnica

```powershell
node -c icons.js
node -c ais-client.js
node -c main.js
```

## ZIP

Actualizar antes de empaquetar:

- version visible de la app.
- parametros `?v=` de `ais-client.js` y `main.js` con formato `yyyyMMdd-nn`, por ejemplo `20260515-03`.
- `stylesheet.css`, `icons.js` y `e1pagehelper.js` deben referenciarse sin cache-buster.
- assets referenciados por HTML/CSS.

ZIP runtime esperado:

```text
home.html
e1pagehelper.js
ais-client.js
main.js
icons.js
stylesheet.css
assets/* si aplica
```

Reglas de importacion JDE validadas contra `PERSONAL_FORM_PLANTILLA_V0`:

- El ZIP debe ser plano, sin carpeta contenedora.
- El nombre recomendado es `<PAGE_NAME>_JDE_yyyyMMdd-nn.zip`; no usar puntos en el segmento de version.
- Orden de entradas recomendado: `home.html`, `e1pagehelper.js`, `ais-client.js`, `main.js`, `icons.js`, `stylesheet.css`.
- No incluir documentacion, `.git`, staging ni fuentes auxiliares salvo peticion expresa.
- Generar desde una carpeta temporal que contenga solo los ficheros runtime.
