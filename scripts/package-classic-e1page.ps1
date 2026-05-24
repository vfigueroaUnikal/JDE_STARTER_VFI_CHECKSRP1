param(
    [Parameter(Mandatory = $true)]
    [string]$PageDir,

    [Parameter(Mandatory = $true)]
    [string]$Version,

    [string]$OutputDir = "dist"
)

$ErrorActionPreference = "Stop"

$resolvedPageDir = Resolve-Path -LiteralPath $PageDir
$repoRoot = Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")
$resolvedOutputDir = Join-Path $repoRoot $OutputDir
$pageName = Split-Path -Leaf $resolvedPageDir
$zip = Join-Path $resolvedOutputDir "$pageName-$Version.zip"
$stage = Join-Path $resolvedOutputDir ("zipstage-$pageName-$Version-" + [guid]::NewGuid().ToString("N"))
$runtimeFiles = @(
    "home.html",
    "e1pagehelper.js",
    "ais-client.js",
    "main.js",
    "icons.js",
    "stylesheet.css"
)

if ($Version -match '\.') {
    throw "JDE import compatibility: Version must not contain dots. Use values like JDE_20260515-03."
}

if (-not (Test-Path -LiteralPath $resolvedOutputDir)) {
    New-Item -ItemType Directory -Path $resolvedOutputDir | Out-Null
}

$homePath = Join-Path $resolvedPageDir "home.html"
$homeText = Get-Content -LiteralPath $homePath -Raw
if ($homeText -match 'e1pagehelper\.js\?v=') {
    throw "JDE import compatibility: reference e1pagehelper.js without ?v= in home.html."
}
if ($homeText -match 'stylesheet\.css\?v=') {
    throw "JDE import compatibility: reference stylesheet.css without ?v= in home.html."
}
if ($homeText -match 'icons\.js\?v=') {
    throw "JDE import compatibility: reference icons.js without ?v= in home.html."
}

foreach ($file in $runtimeFiles) {
    $path = Join-Path $resolvedPageDir $file
    if (-not (Test-Path -LiteralPath $path)) {
        throw "Missing runtime file: $file"
    }
}

foreach ($script in @("icons.js", "ais-client.js", "main.js")) {
    node --check (Join-Path $resolvedPageDir $script)
}

if (Test-Path -LiteralPath $zip) {
    throw "Output ZIP already exists: $zip. Use a new Version value or remove it manually."
}

try {
    New-Item -ItemType Directory -Path $stage | Out-Null
    foreach ($file in $runtimeFiles) {
        Copy-Item -LiteralPath (Join-Path $resolvedPageDir $file) -Destination (Join-Path $stage $file)
    }

    $assets = Join-Path $resolvedPageDir "assets"
    if (Test-Path -LiteralPath $assets) {
        Copy-Item -LiteralPath $assets -Destination (Join-Path $stage "assets") -Recurse
    }

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::Open($zip, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in $runtimeFiles) {
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive,
                (Join-Path $stage $file),
                $file,
                [System.IO.Compression.CompressionLevel]::Optimal
            ) | Out-Null
        }
        $stagedAssets = Join-Path $stage "assets"
        if (Test-Path -LiteralPath $stagedAssets) {
            Get-ChildItem -LiteralPath $stagedAssets -Recurse -File | ForEach-Object {
                $relative = $_.FullName.Substring($stage.Length + 1).Replace("\", "/")
                [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                    $archive,
                    $_.FullName,
                    $relative,
                    [System.IO.Compression.CompressionLevel]::Optimal
                ) | Out-Null
            }
        }
    } finally {
        if ($archive) { $archive.Dispose() }
    }
    Write-Output $zip
} finally {
    if (Test-Path -LiteralPath $stage) {
        Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
    }
}
