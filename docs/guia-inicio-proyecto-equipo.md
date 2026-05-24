# Guia de inicio para proyectos JDE con starter y skills

Esta guia describe como iniciar un nuevo proyecto JDE usando la ultima version del starter y como instalar o actualizar las skills de Codex asociadas al repositorio.

## Requisitos previos

- Tener acceso Git al repositorio `jde_starter`.
- Tener Codex instalado y operativo en el equipo local.
- Tener permisos de escritura en el perfil local del usuario, especialmente en `%USERPROFILE%\.codex\skills`.
- Usar datos ficticios durante el desarrollo inicial. No copiar credenciales, tokens, URLs internas ni payloads reales al repositorio.

## Crear un nuevo proyecto desde la ultima version del starter

1. Clonar el starter o actualizar la copia local existente:

```powershell
git clone <url-del-repositorio-jde_starter> nuevo-proyecto-jde
cd nuevo-proyecto-jde
```

Si ya existe una copia local:

```powershell
cd <ruta-del-starter>
git checkout main
git pull
```

2. Crear una rama para adaptar el nuevo proyecto:

```powershell
git checkout -b feature/inicio-proyecto
```

3. Revisar y adaptar `AGENTS.md`:

- Cliente o area funcional.
- Modulo JDE.
- Convenciones de nombres.
- Restricciones de seguridad.
- Reglas de AIS, Orchestrator, Groovy y E1 Pages.
- Cualquier limitacion del entorno empresarial.

4. Revisar la estructura base:

```text
prompts/          Prompts reutilizables para Codex
groovy/           Plantillas y utilidades Groovy
orchestrations/   Patrones y naming de orquestaciones
e1pages/          Templates, snippets y guidelines para E1 Pages
docs/             Checklists y guias
tests/            Payloads ficticios de ejemplo
codex-skills/     Skills versionadas para el equipo
scripts/          Utilidades del starter
```

5. Seleccionar el punto de partida:

- Para Groovy: `groovy/templates/`.
- Para E1 Pages: `e1pages/templates/`.
- Para integraciones AIS: `e1pages/snippets/`.
- Para orquestaciones: `orchestrations/`.
- Para instrucciones a Codex: `prompts/`.

6. Documentar decisiones funcionales y tecnicas en `docs/`.

7. Antes de entregar cambios, revisar:

- No hay credenciales, tokens, URLs sensibles ni datos personales.
- Los ejemplos usan datos ficticios.
- Los nombres siguen las convenciones del repo.
- Los errores y respuestas son JSON-friendly cuando aplique.
- Las E1 Pages no introducen frameworks externos salvo aprobacion explicita.

## Instalar las skills asociadas al starter

Las skills versionadas viven dentro del repositorio en:

```text
codex-skills/
```

La skill `jde-e1pages` tambien vive en:

```text
.agents/skills/jde-e1pages/
```

Esa ruta es la fuente repo/equipo: Codex la detecta al abrir el repositorio y la pone disponible para cualquier usuario que trabaje dentro del starter, sin instalarla en "Personal".

Para sincronizar skills desde `codex-skills/` hacia `.agents/skills/`:

```powershell
.\scripts\install-skills.ps1 -SkillName jde-e1pages -RepoScope
```

Para instalarlas en el entorno local de Codex:

```powershell
.\scripts\install-skills.ps1
```

El script copia todas las skills a:

```text
%USERPROFILE%\.codex\skills
```

Despues de instalar, abrir una nueva sesion de Codex para asegurar que detecta las skills.

## Ver skills disponibles en el starter

```powershell
.\scripts\install-skills.ps1 -List
```

## Instalar solo una skill

```powershell
.\scripts\install-skills.ps1 -SkillName jde-e1pages
```

Tambien se pueden instalar varias:

```powershell
.\scripts\install-skills.ps1 -SkillName jde-e1pages,jde-externalforms
```

## Actualizar a la ultima version de skills

1. Actualizar el starter:

```powershell
git checkout main
git pull
```

2. Reinstalar las skills:

```powershell
.\scripts\install-skills.ps1
```

El instalador reemplaza la copia local de cada skill por la version del repositorio. Si un desarrollador ha hecho cambios locales en `%USERPROFILE%\.codex\skills`, debe pasarlos primero a `codex-skills/` y subirlos a Git mediante una rama y pull request.

## Publicar una skill a nivel organizacion

Usar este criterio:

- Para este repositorio y sus proyectos derivados: mantener la skill en `.agents/skills/<skill>/`.
- Para uso personal en cualquier repositorio: instalar en `%USERPROFILE%\.codex\skills`.
- Para distribuirla de forma reutilizable fuera de un repo concreto, o combinarla con integraciones, empaquetarla como plugin de Codex y publicarlo segun el proceso de administracion de la organizacion.
- Este starter ya incluye el plugin `plugins/qualita-jde-e1pages/` y el marketplace `.agents/plugins/marketplace.json`.

El flujo recomendado para la skill JDE E1 Pages es:

1. Editar primero `codex-skills/jde-e1pages/`.
2. Sincronizar los cambios en `.agents/skills/jde-e1pages/`:

```powershell
.\scripts\install-skills.ps1 -SkillName jde-e1pages -RepoScope
```

3. Probar en una sesion nueva de Codex dentro del repositorio.
4. Subir los cambios por pull request.
5. Si debe estar disponible fuera del starter, crear un plugin corporativo que incluya la skill.

La guia detallada de plugin corporativo esta en `docs/guia-plugin-corporativo-codex.md`.

## Flujo recomendado para evolucionar skills en equipo

1. Crear una rama:

```powershell
git checkout -b feature/mejora-skill-e1pages
```

2. Editar la skill dentro de `codex-skills/<nombre-skill>/`.

3. Si la skill debe estar disponible a nivel repo/equipo, sincronizarla tambien en `.agents/skills/<nombre-skill>/`:

```powershell
.\scripts\install-skills.ps1 -SkillName <nombre-skill> -RepoScope
```

4. Instalarla localmente para probarla si hace falta usarla fuera del repo:

```powershell
.\scripts\install-skills.ps1 -SkillName <nombre-skill>
```

5. Abrir una nueva sesion de Codex y probarla con un caso realista.

6. Revisar que la skill no contiene credenciales, rutas personales innecesarias ni informacion sensible.

7. Subir cambios a Git:

```powershell
git add codex-skills docs scripts
git commit -m "Actualiza skills de Codex para JDE"
git push -u origin feature/mejora-skill-e1pages
```

8. Crear pull request para revision del equipo.

## Uso recomendado en Codex

Ejemplos:

```text
Usa la skill jde-e1pages para crear una E1 Page de consulta de pedidos abiertos con filtros, tabla, loader y gestion de errores.
```

```text
Usa la skill jde-e1pages para revisar esta E1 Page. Busca riesgos de seguridad, validacion, UX y compatibilidad AIS/Orchestrator.
```

```text
Usa la skill jde-externalforms para preparar una integracion segura con formularios externos de JDE.
```

## Buenas practicas

- Mantener las skills en Git como fuente oficial.
- Instalar desde `codex-skills/`, no editar directamente la copia de `%USERPROFILE%\.codex\skills`.
- Actualizar con `git pull` y `.\scripts\install-skills.ps1`.
- Revisar cambios de skills mediante pull request.
- Mantener `SKILL.md` conciso y mover detalles largos a `references/`.
- No versionar datos reales de clientes, credenciales, tokens ni endpoints sensibles.
