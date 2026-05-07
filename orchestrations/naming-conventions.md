# Convenciones de nombres

## Orquestaciones

Formato recomendado: `ORCH_MODULO_ACCION_OBJETO`.

Ejemplos:

- `ORCH_SO_CONSULTAR_PEDIDO`
- `ORCH_INV_VALIDAR_STOCK`
- `ORCH_FIN_CREAR_ASIENTO`

## Service Requests

Formato recomendado: `SR_MODULO_ACCION_OBJETO`.

## Campos de entrada

Usar nombres semÃ¡nticos en camelCase:

- `company`
- `documentNumber`
- `documentType`
- `branchPlant`
- `itemNumber`

## Versionado

Cuando una orquestaciÃ³n cambie contrato de entrada o salida, crear nueva versiÃ³n tÃ©cnica o documentar explÃ­citamente la compatibilidad.
