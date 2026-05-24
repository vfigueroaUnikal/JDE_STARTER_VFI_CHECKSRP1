# Guia de plugin corporativo Codex para JDE

Esta guia describe como publicar y permitir el plugin corporativo `qualita-jde-e1pages`.

## Contenido del plugin

```text
plugins/qualita-jde-e1pages/
  .codex-plugin/plugin.json
  skills/jde-e1pages/
```

El plugin empaqueta la skill `jde-e1pages` para workflows de JD Edwards EnterpriseOne: E1 Pages, Personal Forms, External Forms, AIS Server, Orchestrator y UX empresarial.

## Marketplace corporativo

El marketplace versionado vive en:

```text
.agents/plugins/marketplace.json
```

Incluye:

```text
qualita-jde-e1pages
```

Para uso corporativo fuera de este starter, publicar este repositorio o una copia dedicada como repositorio Git accesible por el equipo, por ejemplo:

```text
qualita-codex-plugins
```

## Alta del marketplace en Codex

Cada usuario puede anadir el marketplace desde Codex CLI:

```powershell
codex plugin marketplace add <org>/<repo-marketplace> --ref main
codex plugin marketplace upgrade
```

Si se usa URL Git:

```powershell
codex plugin marketplace add https://github.com/<org>/<repo-marketplace>.git --ref main
codex plugin marketplace upgrade
```

Para este starter, el remoto actual es:

```powershell
codex plugin marketplace add https://github.com/qualita/jde_starter.git --ref main
codex plugin marketplace upgrade qualita-codex-plugins
```

Despues, abrir Codex y ejecutar:

```text
/plugins
```

Seleccionar `Qualita Codex Plugins` e instalar `Qualita JDE E1 Pages`.

## Prueba local desde este repositorio

Si el marketplace se usa directamente desde este starter:

```powershell
codex plugin marketplace add ./ --ref main
```

Si el comando no acepta `--ref` para una ruta local en la version instalada, usar:

```powershell
codex plugin marketplace add ./
```

Reiniciar Codex y comprobar en `/plugins`.

Nota: `codex plugin marketplace upgrade` solo aplica a marketplaces Git. Para marketplaces locales, Codex usa directamente la ruta registrada.

## Permisos de administracion del workspace

Requiere un workspace owner/admin.

1. Ir a `Workspace Settings > Settings and Permissions`.
2. Confirmar que `Codex Local` esta habilitado para los usuarios que usaran CLI, IDE extension o Codex app.
3. Si se usara Codex Cloud, habilitar `Codex Cloud` y el conector GitHub segun politica interna.
4. Ir a `Workspace Settings > Apps`.
5. Permitir el uso de plugins/apps necesarios para Codex.
6. En Enterprise/Edu con RBAC, crear o ajustar un rol para el equipo JDE.
7. Asignar el rol a los grupos correspondientes.
8. Confirmar que no hay una politica gestionada que bloquee plugins, marketplaces Git o Codex Local.

## Politica recomendada

- Mantener `qualita-jde-e1pages` como plugin skill-only mientras no requiera conectores externos.
- Revisar cambios mediante pull request.
- Versionar cambios en `plugin.json`.
- No incluir credenciales, endpoints reales, tokens, datos personales ni rutas locales de usuarios.
- Usar tags Git para versiones estables, por ejemplo `v1.0.0`.

## Actualizacion del plugin

1. Editar la skill fuente en `codex-skills/jde-e1pages/`.
2. Sincronizar la copia repo:

```powershell
.\scripts\install-skills.ps1 -SkillName jde-e1pages -RepoScope
```

3. Sincronizar la copia incluida en el plugin:

```powershell
.\scripts\sync-corporate-plugin.ps1
```

4. Incrementar `version` en `plugins/qualita-jde-e1pages/.codex-plugin/plugin.json`.
5. Probar en Codex con `/plugins`.
6. Subir PR y publicar tag.
