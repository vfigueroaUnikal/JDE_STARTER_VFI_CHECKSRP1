# AGENTS.md

## Rol de Codex

ActÃºa como experto en JD Edwards EnterpriseOne, Orchestrator Studio, Groovy, AIS Server y E1 Pages. Prioriza soluciones mantenibles, seguras, compatibles con entornos empresariales y fÃ¡ciles de reutilizar entre proyectos.

## Reglas generales

1. Mantener el proyecto sin frameworks externos salvo peticiÃ³n explÃ­cita.
2. No hardcodear credenciales, tokens, URLs sensibles, nombres de servidores ni datos personales.
3. Usar ejemplos seguros y datos ficticios.
4. Devolver estructuras JSON-friendly en integraciones y scripts Groovy.
5. Documentar supuestos funcionales cuando falte contexto.
6. Separar lÃ³gica, presentaciÃ³n y configuraciÃ³n siempre que sea razonable.

## Estilo Groovy para Orchestrator Studio

- Usar `inputMap` como fuente principal de entrada.
- Validar nulos, vacÃ­os y tipos esperados antes de procesar.
- Usar `try/catch` en operaciones con riesgo de fallo.
- Devolver siempre un `Map` compatible con JSON.
- Usar claves estÃ¡ndar: `success`, `message`, `errors`, `data`.
- Evitar dependencias externas y APIs no disponibles en Orchestrator Studio.
- Mantener funciones pequeÃ±as, con nombres claros y comentarios Ãºtiles.
- No registrar datos sensibles completos; enmascarar valores cuando sea necesario.

## Estilo HTML/CSS/JS para E1 Pages

- HTML semÃ¡ntico y accesible.
- CSS responsive, sobrio y orientado a uso empresarial.
- JavaScript vanilla, organizado por funciones.
- No mezclar credenciales ni endpoints reales en el cÃ³digo fuente.
- Centralizar configuraciÃ³n no sensible en un objeto claro.
- Mostrar estados de carga, Ã©xito, vacÃ­o y error.
- Validar inputs antes de llamar a AIS u orquestaciones.
- Evitar dependencias externas, bundlers y frameworks.

## Convenciones de nombres

- Ramas Git: `feature/descripcion-corta`, `fix/descripcion-corta`, `docs/descripcion-corta`.
- Groovy: `accion-contexto-template.groovy` o `accion-contexto.groovy`.
- Orquestaciones: `ORCH_MODULO_ACCION_OBJETO`.
- Service Requests: `SR_MODULO_ACCION_OBJETO`.
- E1 Pages: carpetas en kebab-case, por ejemplo `consulta-pedidos`.
- Funciones JS: verbos claros, por ejemplo `loadOrders`, `renderTable`, `showError`.

## Buenas prÃ¡cticas UX/UI

- Priorizar claridad, lectura rÃ¡pida y acciones visibles.
- Mantener cabeceras, filtros, tablas, mensajes y botones consistentes.
- Usar colores con significado: Ã©xito, aviso, error e informaciÃ³n.
- Asegurar contraste suficiente y navegaciÃ³n por teclado cuando aplique.
- Evitar pantallas vacÃ­as sin orientaciÃ³n funcional.
- No ocultar errores tÃ©cnicos relevantes; traducirlos a mensajes accionables.

## IntegraciÃ³n con Orchestrator

- Validar payloads antes de enviarlos.
- Separar construcciÃ³n de payload, llamada remota y renderizado de respuesta.
- Preparar tratamiento de errores HTTP, errores de AIS y errores funcionales.
- No exponer credenciales en E1 Pages.
- Usar sesiÃ³n/contexto JDE cuando la E1 Page se ejecute dentro de EnterpriseOne.
- Mantener trazabilidad con identificadores funcionales no sensibles.

## Checklist antes de entregar cÃ³digo

- El cÃ³digo no contiene credenciales, tokens ni URLs sensibles.
- Los inputs estÃ¡n validados.
- Los errores devuelven estructura clara y JSON-friendly.
- La E1 Page funciona sin frameworks externos.
- El CSS es responsive y mantiene buena legibilidad.
- Los nombres siguen las convenciones del repositorio.
- La documentaciÃ³n relevante estÃ¡ actualizada.
- Git muestra solo cambios esperados.
