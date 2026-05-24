# PERSONAL_FORM_PLANTILLA_V0

E1 Page de ejemplo lista para clonar. Debe conservar el aspecto canonico de `PERSONAL_FORM_PLANTILLA_V0`: cabecera sticky, boton `(i)`, recarga, badge de conexion, contexto maestro, paneles empresariales, estados visibles, log tecnico plegable y modales funcionales.

Base para E1 Pages, Personal Forms o External Forms embebidos en JD Edwards EnterpriseOne con ejecucion dual:

- `JDE`: ejecutado dentro de EnterpriseOne mediante bridge.
- `LOCAL`: ejecutado en navegador local contra AIS Server para desarrollo.

## Archivos

- `home.html`: estructura principal, cabecera, estados, modal de informacion y modal funcional de ejemplo.
- `stylesheet.css`: estilos responsive y sobrios para uso empresarial embebido.
- `icons.js`: iconos inline sin dependencias externas.
- `main.js`: inicializacion, estado de UI, lectura de parametro maestro, modal `(i)` y flujo de ejemplo.
- `ais-client.js`: cliente AIS dual-mode con `DataService`, `FormService`, normalizacion y entorno local.
- `e1pagehelper.js`: helper JDE de referencia para ejecucion embebida.

## Antes de usar

1. Clonar la carpeta completa y renombrarla en kebab-case.
2. Mantener el layout, clases CSS principales y componentes de cabecera/modal salvo necesidad funcional documentada.
3. Cambiar titulo, subtitulo y `APP_CONFIG`.
4. Definir el parametro maestro real, por ejemplo `AN8`, `DOCO`, `PYID` o equivalente.
5. Configurar entornos locales con placeholders seguros en `AISClient.ENVIRONMENTS`.
6. Mantener credenciales fuera del repositorio. Inyectarlas durante desarrollo local mediante mecanismo seguro del equipo.
7. Sustituir `loadInitialData()` por llamadas reales de negocio.

## AIS LOCAL

- `aisBaseUrlLocal` debe apuntar a la raiz REST de AIS e incluir `/jderest`, por ejemplo `http://host:port/jderest`.
- Los endpoints se construyen concatenando `/v2/tokenrequest`, `/v2/dataservice`, `/v2/formservice`, etc.
- El boton `Recargar` puede forzar credenciales frescas si el proyecto necesita validar usuario/password y pedir un nuevo token.
- No guardar usuario, password, token ni URLs sensibles reales en Git.

## Log AIS

La plantilla usa el visualizador canonico de diagnostico:

```html
<div class="log-section">
  <button type="button" class="log-toggle">Log AIS <span id="log-arrow"></span></button>
  <pre id="ais-log" class="ais-log" style="display:none;"></pre>
</div>
```

Cada entrada debe mostrar URL o servicio bridge, JSON de llamada, JSON de retorno, estado, duracion y mensaje. Antes de pintar el log se deben enmascarar recursivamente `password`, `pass`, `pwd`, `token` y `ps_token`.

## AppStack P0004A

La plantilla incluye un ejemplo de grid UDC mediante `P0004A_W0004AA`. El patron validado usa `appstack open` con:

- control `16` para `SY`
- control `18` para `RT`
- control `22` para buscar
- `returnControlIDs`: `1[10,11]`
- `outputType`: `VERSION2`
- `stackId`: `0`
- `stateId`: `0`

La respuesta se lee en `fs_P0004A_W0004AA.data.gridData.rowset`. Las claves reales de salida son sensibles a mayusculas/minusculas: usar `z_KY_10.value` como codigo y `z_DL01_11.value` como descripcion. No sustituirlas solo por `Z_KY_10` o `Z_DL01_11`.

## Validacion

```powershell
node -c icons.js
node -c ais-client.js
node -c main.js
```

## ZIP Runtime

Para importar en JDE normalmente bastan:

```text
home.html
e1pagehelper.js
ais-client.js
main.js
icons.js
stylesheet.css
assets/* si existen referencias
```

Compatibilidad de importacion JDE validada contra `PERSONAL_FORM_PLANTILLA_V0`:

- El ZIP debe ser plano, con los ficheros en la raiz y sin carpeta contenedora.
- Nombre recomendado: `EXTERNAL_FORM_PLANTILLA_V0_JDE_yyyyMMdd-nn.zip`, sin puntos en el segmento de version.
- Orden de entradas recomendado: `home.html`, `e1pagehelper.js`, `ais-client.js`, `main.js`, `icons.js`, `stylesheet.css`.
- No incluir `.md`, `.git`, carpetas de staging ni documentacion salvo peticion expresa.
- Mantener `stylesheet.css`, `icons.js` y `e1pagehelper.js` referenciados sin cache-buster.
- Versionar solo `ais-client.js` y `main.js` con `?v=yyyyMMdd-nn`, por ejemplo `?v=20260515-03`.
- Evitar cache-busters con puntos, por ejemplo `20260515.2`, porque algunas importaciones de JDE los rechazan como formato no valido.
