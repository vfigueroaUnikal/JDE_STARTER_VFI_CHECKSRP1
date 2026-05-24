# ORCH_INV_UPDATE_BRANCH_SRP1

## Objetivo

Orquestacion existente usada por `VFI_CHECKSRP1` para actualizar el `SRP1` de las sucursales/planta del articulo indicado.

La carga del arbol no usa Orchestrator. Esta orquestacion solo aplica la actualizacion.

## Entrada real esperada

La E1 Page envia un unico parametro:

```json
{
  "itemLITM": "1001"
}
```

## Salida real soportada

La pagina interpreta respuestas con este formato:

```json
{
  "itemLITM": "1001",
  "DREQ_INV_UPDATE_BRANCH_SEARCH_F4102": {
    "tableId": "F4102",
    "rowset": [
      {
        "Business Unit": "          30"
      }
    ],
    "records": 1,
    "moreRecords": false
  },
  "RULE_INV_UPDATE_BRANCH_Repeating": [
    {},
    {
      "continuedOnError": [
        {
          "step": "SREQ_INV_UPDATE_BRANCH_SRP1",
          "message": "Detalle de error funcional",
          "type": "application"
        }
      ]
    }
  ],
  "jde__status": "SUCCESS"
}
```

## Tratamiento en la E1 Page

- `jde__status = SUCCESS` se considera ejecucion correcta de la orquestacion.
- `DREQ_INV_UPDATE_BRANCH_SEARCH_F4102.records` se muestra como cantidad de plantas revisadas.
- Si existe cualquier `continuedOnError`, la pagina muestra advertencia y deja el detalle completo en `Log AIS`.
- Si la respuesta trae `success: false` o un estado JDE distinto de `SUCCESS`, la pagina muestra error.

## Checklist

- Publicar la orquestacion con nombre exacto `ORCH_INV_UPDATE_BRANCH_SRP1`, o ajustar `updateBranchesOrchestration` en `e1pages/vfi-checksrp1/main.js`.
- Confirmar que el usuario de prueba tiene permiso para ejecutarla.
- Probar desde Orchestrator Studio con:

```json
{
  "itemLITM": "1001"
}
```
