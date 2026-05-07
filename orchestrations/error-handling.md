# GestiÃ³n de errores

## Estructura recomendada

```json
{
  "success": false,
  "message": "Validacion no superada",
  "errors": [
    { "field": "company", "message": "La compania es obligatoria" }
  ],
  "data": {}
}
```

## Buenas prÃ¡cticas

- Separar errores de validaciÃ³n, funcionales y tÃ©cnicos.
- No exponer trazas completas al usuario final.
- Incluir mensajes accionables.
- Mantener cÃ³digos o campos estables para que las E1 Pages puedan mostrarlos correctamente.
- Registrar solo informaciÃ³n necesaria y no sensible.
