# JDE Integrated External Form

Plantilla base tecnica para E1 Pages, Personal Forms o External Forms embebidos en JD Edwards EnterpriseOne con ejecucion dual:

- `JDE`: ejecutado dentro de EnterpriseOne mediante bridge.
- `LOCAL`: ejecutado en navegador local contra AIS Server para desarrollo.

Para clonar una pagina funcional nueva con el aspecto canonico de `PERSONAL_FORM_PLANTILLA_V0`, usar primero `e1pages/examples/personal-form-plantilla-v0/`. Esta carpeta conserva esta misma estructura visual como ejemplo listo para adaptar.

## Archivos

- `home.html`: estructura principal, cabecera, estados, modal de informacion y modal funcional de ejemplo.
- `stylesheet.css`: estilos responsive y sobrios para uso empresarial embebido.
- `icons.js`: iconos inline sin dependencias externas.
- `main.js`: inicializacion, estado de UI, lectura de parametro maestro, modal `(i)` y flujo de ejemplo.
- `ais-client.js`: cliente AIS dual-mode con `DataService`, `FormService`, normalizacion y entorno local.
- `e1pagehelper.js`: helper JDE de referencia para ejecucion embebida.

## Antes de usar

1. Cambiar titulo, subtitulo y `APP_CONFIG`.
2. Definir el parametro maestro real, por ejemplo `AN8`, `DOCO`, `PYID` o equivalente.
3. Configurar entornos locales con placeholders seguros en `AISClient.ENVIRONMENTS`.
4. Mantener credenciales fuera del repositorio. Inyectarlas durante desarrollo local mediante mecanismo seguro del equipo.
5. Sustituir `loadInitialData()` por llamadas reales de negocio.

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

Reglas de compatibilidad JDE:

- Generar un ZIP plano, sin carpeta raiz intermedia.
- Incluir solo assets runtime salvo que el proyecto pida documentacion.
- Referenciar `stylesheet.css`, `icons.js` y `e1pagehelper.js` sin `?v=`.
- Usar cache-busters `yyyyMMdd-nn` solo en `ais-client.js` y `main.js`.
- Nombrar el ZIP como `<PAGE_NAME>_JDE_yyyyMMdd-nn.zip`, sin puntos en la version.
- Mantener el orden de entradas: `home.html`, `e1pagehelper.js`, `ais-client.js`, `main.js`, `icons.js`, `stylesheet.css`.
