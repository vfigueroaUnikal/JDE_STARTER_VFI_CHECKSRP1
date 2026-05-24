# VFI_CHECKSRP1

Version importable actual: `20260524-07`.

E1 Page para revisar diferencias de `SRP1` entre el maestro de articulo y sus sucursales/plantas, y actualizar las plantas mediante Orchestrator.

## Acceso a datos

La carga del arbol no requiere Orchestrator. La pagina consulta AIS DataService directamente:

- `F4101`: articulo raiz por `LITM`.
- `F4102`: sucursales/planta por `ITM` o `LITM`.
- `F0006`: nombre de `MCU`.
- BSFN `GetUDC`: descripcion de `SRP1` para UDC `41|S1` con fallback tecnico a `F0005`.

La actualizacion masiva de `SRP1` se realiza mediante Orchestrator, segun el punto 3.3 del requerimiento, usando `ORCH_INV_UPDATE_BRANCH_SRP1`. La pagina envia solo `{ "itemLITM": "<LITM>" }` y procesa `jde__status`, `DREQ_INV_UPDATE_BRANCH_SEARCH_F4102.records` y `continuedOnError`. Ver contrato en `orchestrations/VFI_CHECKSRP1_ORCH_INV_UPDATE_BRANCH_SRP1.md`.

La carga inicial acepta un parametro `LITM` para filtrar automaticamente el arbol. Puede llegar por query string, por ejemplo `home.html?LITM=ITEM-DEMO`, o por Form Interconnect (`FISTRUCT`) con id/descripcion `LITM`.

Cuando `LITM` viene informado, la pagina precarga el campo `Item` y ejecuta la consulta inicial con ese filtro.

El Log AIS muestra el payload enviado y la respuesta completa de cada DataService para diagnosticar permisos, nombres de campos y resultados vacios.

## Estructura JSON esperada

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "litm": "ITEM-DEMO",
        "dsc1": "Descripcion demo",
        "lnty": "S",
        "stkt": "M",
        "aitm": "ITEM-DEMO-LARGO",
        "aitmDescription": "Descripcion codigo largo",
        "srp1": "A10",
        "srp1Description": "Descripcion UDC",
        "branches": [
          {
            "mcu": "M30",
            "name": "Planta demo",
            "lnty": "S",
            "stkt": "M",
            "srp1": "A10",
            "srp1Description": "Descripcion UDC"
          }
        ]
      }
    ]
  }
}
```

En modo `LOCAL` sin credenciales configuradas, la pagina muestra datos demo para validar UI, arbol expand/collapse, iconos de advertencia y toast de actualizacion.

## Prueba local con usuario JDE

Arrancar la pagina desde la carpeta runtime:

```powershell
cd e1pages/vfi-checksrp1
python -m http.server 8765 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8765/home.html` e introducir:

- `AIS URL`: URL base AIS con `/jderest`, por ejemplo `https://ais.example.com/jderest`.
- `Entorno`: codigo del entorno JDE a enviar en las llamadas LOCAL.
- `Usuario` y `Clave`: credenciales JDE para `tokenrequest`.

La clave no se guarda en `sessionStorage` y se limpia del campo tras autenticar. Si el navegador muestra error CORS, la prueba LOCAL requiere habilitar el origen `http://127.0.0.1:8765` en AIS o probar la pagina embebida en JDE para usar el bridge de sesion.
