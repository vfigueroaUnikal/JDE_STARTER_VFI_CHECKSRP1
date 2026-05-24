param(
    [string]$SkillName = "jde-e1pages",
    [string]$PluginName = "qualita-jde-e1pages"
)

$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$sourcePath = Join-Path $repoRoot "codex-skills\$SkillName"
$targetSkillsRoot = Join-Path $repoRoot "plugins\$PluginName\skills"
$targetPath = Join-Path $targetSkillsRoot $SkillName

if (-not (Test-Path -LiteralPath $sourcePath)) {
    throw "No se encontro la skill fuente: $sourcePath"
}

if (-not (Test-Path -LiteralPath (Join-Path $sourcePath "SKILL.md"))) {
    throw "La skill fuente no contiene SKILL.md: $sourcePath"
}

New-Item -ItemType Directory -Force -Path $targetSkillsRoot | Out-Null

if (Test-Path -LiteralPath $targetPath) {
    $resolvedTarget = Resolve-Path -LiteralPath $targetPath
    $resolvedRoot = Resolve-Path -LiteralPath $targetSkillsRoot

    if (-not $resolvedTarget.Path.StartsWith($resolvedRoot.Path, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Ruta destino no segura: $resolvedTarget"
    }

    Remove-Item -LiteralPath $targetPath -Recurse -Force
}

Copy-Item -LiteralPath $sourcePath -Destination $targetPath -Recurse
Write-Host "Skill sincronizada en plugin:" $SkillName "->" $targetPath
