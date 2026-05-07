# Patrones de Orchestrator

## Validar y ejecutar

1. Recibir payload.
2. Validar campos obligatorios.
3. Normalizar formatos.
4. Ejecutar Service Request o lÃ³gica Groovy.
5. Transformar respuesta.
6. Devolver estructura JSON-friendly.

## Consulta para E1 Page

Usar respuestas con `items`, `count` y `summary` cuando se alimenten tablas o dashboards.

## OperaciÃ³n transaccional

Validar todo antes de modificar datos. Devolver identificadores funcionales creados o actualizados y mensajes claros para el usuario.
