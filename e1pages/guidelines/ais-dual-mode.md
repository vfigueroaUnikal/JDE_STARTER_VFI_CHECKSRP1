# AIS Dual Mode

Guia para E1 Pages, Personal Forms o External Forms que deben funcionar embebidas en JD Edwards y tambien en local contra AIS Server.

## Principio Base

Toda utilidad integrada debe soportar:

- `JDE`: la sesion, usuario y entorno los gestiona EnterpriseOne.
- `LOCAL`: la pagina autentica contra AIS para desarrollo y pruebas.

No desarrollar solo para local ni solo para JDE salvo decision explicita del proyecto.

## Deteccion De Modo

Usar `FISTRUCT` como senal principal:

```js
if (typeof FISTRUCT !== 'undefined' && FISTRUCT !== null) {
  // JDE
} else {
  // LOCAL
}
```

Puede reforzarse con helpers del bridge JDE, pero no eliminar la comprobacion de `FISTRUCT`.

## Contrato Minimo Del Cliente AIS

El cliente AIS reutilizable debe exponer, como minimo:

```js
AISClient.detectMode()
AISClient.getMode()
AISClient.isLocalMode()
AISClient.isJDEMode()
AISClient.getVersion()
AISClient.getCurrentEnvironment()
AISClient.getCurrentUser()
AISClient.getEnvironmentOptions()
AISClient.setLocalEnvironment(code)
AISClient.resolveCurrentEnvironment()
AISClient.CONFIG
AISClient.ENVIRONMENTS
```

## Entornos

Modelar entornos como configuracion declarativa:

```js
const ENVIRONMENTS = {
  DEV: {
    code: 'DEV',
    label: 'Desarrollo',
    aisBaseUrlLocal: 'https://ais-dev.example.com/jderest'
  }
};
```

Reglas:

- En `LOCAL`, construir o leer la URL AIS desde configuracion no sensible.
- La URL base LOCAL debe incluir `/jderest`; el cliente debe concatenar endpoints `/v2/...`, por ejemplo `aisBaseUrlLocal + '/v2/dataservice'`.
- En `JDE`, mostrar el entorno heredado de sesion.
- Permitir cambio de entorno solo en `LOCAL`.
- Persistir el entorno local en `?ENV=...` cuando sea util.

## Autenticacion

En `JDE`:

- No pedir usuario ni password.
- No enviar `token` manual.
- No enviar `deviceName` si el bridge lo gestiona.
- Usar `callAISServiceV2` o helper equivalente.

En `LOCAL`:

- Autenticar con `tokenrequest`.
- Enviar `deviceName`.
- Reautenticar ante `401`, `403` o `444`.
- Si `Recargar` debe validar credenciales frescas, limpiar token/password en memoria y pedir usuario/password antes de solicitar un nuevo token.
- Mantener credenciales fuera de Git.

## Log AIS

Usar el visualizador canonico cuando se necesite diagnostico AIS:

```html
<div class="log-section">
  <button type="button" class="log-toggle">Log AIS <span id="log-arrow"></span></button>
  <pre id="ais-log" class="ais-log" style="display:none;"></pre>
</div>
```

Cada entrada debe incluir URL o servicio bridge, JSON de llamada, JSON de retorno, estado, duracion y mensaje. Enmascarar recursivamente `password`, `pass`, `pwd`, `token` y `ps_token` antes de escribir en pantalla o consola.

## Informacion Visible

La pagina debe mostrar en el modal `(i)`:

- version
- usuario
- modo
- entorno

En `LOCAL`, incluir selector de entorno. En `JDE`, explicar que el entorno viene de la sesion y no es editable.

## Inicializacion Recomendada

```text
init()
  -> registrar log callback
  -> detectar modo
  -> resolver entorno
  -> resolver usuario
  -> leer parametro maestro
  -> autenticar solo si LOCAL
  -> cargar catalogos
  -> cargar datos funcionales
  -> renderizar
```

## Checklist

- `FISTRUCT` detecta correctamente modo JDE.
- El parametro maestro no esta hardcodeado en JDE.
- El usuario JDE se intenta resolver desde el bridge.
- `deviceName` se conserva en LOCAL.
- Las credenciales locales no estan en Git.
- El modal `(i)` cambia de comportamiento segun modo.
- El log AIS no expone credenciales ni tokens y muestra URL, request y response cuando se activa diagnostico.
- Los errores HTTP, AIS y funcionales se distinguen.
