# JDE External Form UX

Guia UX/UI para E1 Pages y External Forms integradas en JD Edwards.

## Principios

- El usuario debe ver siempre el contexto maestro.
- Los codigos JDE deben ir acompanados de descripcion cuando exista.
- Las claves deben diferenciarse claramente de los datos editables.
- La pantalla debe guiar, no exponer campos sueltos sin contexto.

## Cabecera

Usar una cabecera sticky no invasiva con:

- titulo de aplicacion
- subtitulo funcional
- boton `(i)` visible
- accion de recarga si aplica
- badge de conexion
- bloque de contexto maestro

El contexto maestro debe mostrar:

- identificador principal en monospace
- descripcion o nombre
- metadatos secundarios cuando aporten valor

## Modal `(i)`

Obligatorio en External Forms integradas.

Contenido minimo:

- version
- usuario
- modo
- entorno

Comportamiento:

- `LOCAL`: selector de entorno editable.
- `JDE`: entorno heredado y no editable.

El boton `(i)` debe seguir siendo reconocible aunque falle el icono SVG.

## Identificadores JDE

### `AN8` Y `PA8`

- Mostrar codigo en monospace.
- Acompanar de nombre o descripcion si existe.
- Si el usuario debe elegirlo, usar autocomplete por codigo o nombre.
- Guardar valor real separado del valor visible.

Formato recomendado:

```text
Descripcion - AN8
```

### `CO`, `KCO`, `KCOO`

- Mostrar codigo y descripcion.
- Si es seleccionable, usar autocomplete contra maestra de companias.
- Si forma parte de una clave compuesta, ubicarlo en bloque `Identificacion`.

### UDCs

- Mostrar `CODIGO - Descripcion`.
- Evitar selectores con solo codigo si existe descripcion.

## Modales Funcionales

Estructura recomendada:

1. Titulo claro.
2. Boton de cierre.
3. Bloque `Identificacion`.
4. Ayuda breve si aplica.
5. Datos editables agrupados por dominio.
6. Footer con `Guardar` y `Cancelar` o `Cerrar`.
7. Estado visible del guardado.

Usar readonly cuando:

- el dato viene de JDE.
- el dato es clave.
- cambiarlo obligaria a recrear el registro.
- el flujo no soporta cambios seguros.

## Estados

Toda pantalla debe contemplar:

- cargando
- conectado
- desconectado
- vacio
- error
- guardando
- sin cambios
- guardado correcto

## Empty States

No dejar tablas o paneles vacios sin orientacion.

Mostrar:

- mensaje claro
- breve causa probable
- accion primaria cuando aplique

## Acciones Destructivas

Antes de borrar:

- indicar que se va a eliminar.
- mostrar claves afectadas.
- explicar impacto si borra datos relacionados.
- confirmar que no se puede deshacer cuando aplique.

## Responsive

Las pantallas deben funcionar dentro de iframe JDE:

- cabecera sticky compacta.
- modales con ancho maximo.
- listas con scroll.
- layout legible en anchuras estrechas.
- texto sin solaparse con botones o badges.
