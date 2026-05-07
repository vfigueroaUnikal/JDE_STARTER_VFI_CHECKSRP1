# Groovy para Orchestrator Studio

Esta carpeta contiene plantillas y utilidades para scripts Groovy usados en JD Edwards EnterpriseOne Orchestrator Studio.

## Reglas base

- Entrada mediante `inputMap`.
- Salida como `Map` JSON-friendly.
- Validar datos antes de procesar.
- Encapsular errores con `success = false`.
- Evitar dependencias externas.
- No incluir credenciales, tokens ni endpoints reales.

## Estructura recomendada de respuesta

```groovy
return [
  success: true,
  message: 'Proceso completado correctamente',
  errors : [],
  data   : [clave: 'valor']
]
```

## Carpetas

- `templates/`: bases para nuevos scripts.
- `utils/`: funciones copiables para validaciones comunes.
- `examples/`: ejemplos funcionales sin datos sensibles.
