# GuÃ­a de uso de Codex para proyectos JDE

## Crear un nuevo Groovy script

Pide a Codex el objetivo funcional, las entradas de `inputMap`, validaciones, salida esperada y errores posibles. Ejemplo:

```text
Crea un Groovy para Orchestrator Studio que valide company, documentNumber y amount. Debe devolver success, message, errors y data.
```

## Crear una nueva E1 Page

Indica usuario objetivo, datos, acciones y orquestaciones implicadas. Ejemplo:

```text
Crea una E1 Page vanilla para consultar pedidos abiertos por compania, con filtros, tabla, loader y mensajes de error.
```

## Revisar cÃ³digo existente

Entrega el archivo o carpeta y pide revisiÃ³n por severidad. Ejemplo:

```text
Revisa este Groovy para Orchestrator. Busca errores de compatibilidad, validacion, seguridad y estructura de respuesta.
```

## Mejorar UX/UI

Describe el contexto de negocio y el flujo principal. Ejemplo:

```text
Mejora la UX/UI de esta E1 Page para usuarios de compras. MantÃ©n HTML, CSS y JavaScript vanilla.
```

## Integrar una E1 Page con una orquestaciÃ³n

Proporciona nombre de orquestaciÃ³n, campos de entrada, campos de salida y modo de ejecuciÃ³n. Ejemplo:

```text
Integra esta E1 Page con ORCH_INV_VALIDAR_STOCK. No incluyas credenciales ni URLs reales. Gestiona errores HTTP y funcionales.
```

## Documentar una soluciÃ³n

Pide documentaciÃ³n tÃ©cnica y funcional separada. Ejemplo:

```text
Documenta esta soluciÃ³n JDE con objetivo, alcance, entradas, salidas, orquestaciones, seguridad, pruebas y paso a produccion.
```

## Consejos prÃ¡cticos

- Pide cambios pequeÃ±os y verificables.
- Comparte reglas del cliente en `AGENTS.md`.
- Solicita checklist antes de entregar.
- Pide que Codex no elimine nada existente sin confirmaciÃ³n.
