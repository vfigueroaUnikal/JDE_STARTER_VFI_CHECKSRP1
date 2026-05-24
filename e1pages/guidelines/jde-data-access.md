# JDE Data Access

Guia para acceder a tablas, vistas, formularios y grids de JD Edwards desde E1 Pages integradas.

## Separacion De Capas

- La UI no debe conocer detalles AIS de bajo nivel.
- El cliente AIS debe concentrar `DataService`, `FormService`, autenticacion, entorno y normalizacion.
- La UI debe llamar funciones de alto nivel: `loadSupplier`, `saveConfig`, `deleteRole`, `loadCatalogs`.
- En `LOCAL`, configurar la base AIS con `/jderest` incluido y construir llamadas con endpoints `/v2/...`.
- El cliente AIS debe poder emitir diagnostico seguro con URL, JSON de llamada y JSON de retorno, enmascarando credenciales y tokens.

## `DataService`

Usar cuando el origen real sea una tabla o vista y no haga falta reproducir comportamiento de formulario.

Ejemplos habituales:

- `F0101`
- `F0116`
- `F0010`
- `F0005`
- `F0401`
- `F0401T`
- `F0092` / `V0092A`

Regla critica:

```js
function val(v) {
  if (v == null) return '';
  if (typeof v === 'object' && 'value' in v) return v.value;
  return v;
}
```

Leer siempre valores `DataService` con `val()` porque pueden venir como objeto en JDE y como valor plano en LOCAL.

## Control IDs

- Preservar `returnControlIDs` y `controlId` validados en Postman, logs AIS u Orchestrator exports.
- No inventar aliases.
- Si un payload validado usa `F0010.CO`, mantener `F0010.CO`.
- Si el data item validado es `F0101.AN8`, no convertirlo a `F0101.ABAN8`.

## `FormService` Query

Usar cuando la fuente funcional real sea un formulario JDE y su grid aplique reglas de negocio necesarias.

Reglas:

- Usar `formServiceAction: 'R'`.
- Externalizar forms, botones, grids, QBE y `returnControlIDs`.
- Normalizar grids una vez con `parseFormServiceGrid()`.
- No aplicar `val()` de nuevo sobre filas ya normalizadas.

## `FormService` Edit

Patron base:

1. Abrir formulario.
2. Aplicar cabecera o QBE.
3. Ejecutar `Find`.
4. Localizar `rowIndex`.
5. Ejecutar `SelectRow`, `SetControlValue` o accion equivalente.
6. Guardar con `DoAction(OK)`.
7. Releer y verificar.

`rowIndex` es transitorio y nunca debe tratarse como clave funcional.

## `AppStack`

Usar solo cuando el dato o accion dependa de navegacion real entre formularios.

Reglas:

- Preferir payload exacto validado por Orchestrator export, Postman o log AIS.
- Mantener en una sola llamada las acciones que necesiten preservar estado.
- Revisar errores de formulario, no solo `sysErrors`.
- No migrar formularios custom a `AppStack` sin validacion funcional.

### P0004A Para UDCs

Para leer codigos definidos por usuario desde `P0004A_W0004AA`, usar `AppStack` cuando el flujo validado sea la pantalla real. Patron probado:

- `formName`: `P0004A_W0004AA`
- `version`: `ZJDE0001`
- `action`: `open`
- `outputType`: `VERSION2`
- `formRequest.returnControlIDs`: `1[10,11]`
- `SetControlValue` control `16` para `SY`
- `SetControlValue` control `18` para `RT`
- `DoAction` control `22` para buscar
- `stackId`: `0`
- `stateId`: `0`

La salida se lee en `fs_P0004A_W0004AA.data.gridData.rowset`. Para pintar el grid, usar `z_KY_10.value` como codigo y `z_DL01_11.value` como descripcion. Estas claves son sensibles a mayusculas/minusculas: `z_KY_10` y `z_DL01_11` no son equivalentes a `Z_KY_10` y `Z_DL01_11`.

## Cache Y Lecturas Frescas

Tras altas, ediciones o borrados:

- invalidar cache local si existe.
- hacer lecturas frescas.
- verificar si el cambio esperado aparece.
- no bloquear indefinidamente si JDE tarda en reflejar datos.

## UDCs Y Catalogos

- No hardcodear descripciones si existen UDCs o maestras.
- Cachear UDCs cuando se usen en varios campos.
- Mostrar `CODIGO - Descripcion` en selects.

## Errores

Distinguir:

- no encontrado
- validacion de entrada
- error HTTP
- error AIS/session
- error de formulario JDE
- error funcional de negocio
- verificacion no concluyente

El mensaje al usuario debe ser accionable; el log tecnico debe conservar detalle no sensible.

## Diagnostico AIS Seguro

Cuando se investiguen errores de AIS, registrar:

- URL completa o servicio bridge invocado.
- JSON de llamada.
- JSON de retorno.
- estado, HTTP status si aplica, duracion y mensaje.

Antes de pintar o registrar, enmascarar recursivamente `password`, `pass`, `pwd`, `token` y `ps_token`.
