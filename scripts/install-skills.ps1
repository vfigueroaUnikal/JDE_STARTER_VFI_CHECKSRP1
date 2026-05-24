param(
    [string[]]$SkillName = @(),
    [switch]$RepoScope,
    [switch]$List
)

$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$sourceRoot = Join-Path $repoRoot "codex-skills"
$targetRoot = if ($RepoScope) {
    Join-Path $repoRoot ".agents\skills"
} else {
    Join-Path $env:USERPROFILE ".codex\skills"
}

if (-not (Test-Path -LiteralPath $sourceRoot)) {
    throw "No se encontro la carpeta de skills versionadas: $sourceRoot"
}

$availableSkills = Get-ChildItem -LiteralPath $sourceRoot -Directory | Sort-Object Name

if ($List) {
    $availableSkills | ForEach-Object { Write-Host $_.Name }
    exit 0
}

if ($SkillName.Count -gt 0) {
    $selectedSkills = foreach ($name in $SkillName) {
        $match = $availableSkills | Where-Object { $_.Name -eq $name }
        if (-not $match) {
            throw "Skill no encontrada en codex-skills: $name"
        }
        $match
    }
} else {
    $selectedSkills = $availableSkills
}

New-Item -ItemType Directory -Force -Path $targetRoot | Out-Null

foreach ($skill in $selectedSkills) {
    $skillFile = Join-Path $skill.FullName "SKILL.md"
    if (-not (Test-Path -LiteralPath $skillFile)) {
        throw "La skill '$($skill.Name)' no contiene SKILL.md"
    }

    $targetPath = Join-Path $targetRoot $skill.Name

    if (Test-Path -LiteralPath $targetPath) {
        $resolvedTarget = Resolve-Path -LiteralPath $targetPath
        $expectedRoot = Resolve-Path -LiteralPath $targetRoot

        if (-not $resolvedTarget.Path.StartsWith($expectedRoot.Path, [System.StringComparison]::OrdinalIgnoreCase)) {
            throw "Ruta destino no segura: $resolvedTarget"
        }

        Remove-Item -LiteralPath $targetPath -Recurse -Force
    }

    Copy-Item -LiteralPath $skill.FullName -Destination $targetPath -Recurse
    Write-Host "Skill instalada:" $skill.Name
}

if ($RepoScope) {
    Write-Host "Sincronizacion repo/equipo completada en:" $targetRoot
} else {
    Write-Host "Instalacion personal completada en:" $targetRoot
}
