<#
.SYNOPSIS
  Genere les seed ISOs cloud-init pour les 3 VM VirtualBox.
  Utilise Python + pycdlib (pas besoin de WSL2 Ubuntu).
  Doit etre execute AVANT terraform apply.

.PREREQUISITES
  - Python 3.x installe
  - pycdlib installe : python -m pip install pycdlib

.EXAMPLE
  .\prepare.ps1 -SshPubKey "ssh-ed25519 AAAA..." `
                -Vm1Ip "192.168.100.10" `
                -Vm2Ip "192.168.100.20" `
                -Vm3Ip "192.168.100.30"
#>

param(
    [Parameter(Mandatory)][string] $SshPubKey,
    [Parameter(Mandatory)][string] $Vm1Ip,
    [Parameter(Mandatory)][string] $Vm2Ip,
    [Parameter(Mandatory)][string] $Vm3Ip,
    [string] $Gateway = "192.168.100.1",
    [string] $Prefix  = "24",
    [string] $VmUser  = "ubuntu"
)

$ErrorActionPreference = "Stop"

# cloud-init exige que user-data commence EXACTEMENT par "#cloud-config".
# UTF8 avec BOM (EF BB BF) casse cette detection -> ecriture en UTF-8 SANS BOM.
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$ScriptDir    = Split-Path -Parent $MyInvocation.MyCommand.Path
$CloudInitDir = Resolve-Path (Join-Path $ScriptDir "..\cloud-init")
$SeedsDir     = Join-Path $CloudInitDir "seeds"
$PythonScript = Join-Path $ScriptDir "create_iso.py"

if (-not (Test-Path $SeedsDir)) {
    New-Item -ItemType Directory -Path $SeedsDir | Out-Null
}

try {
    $null = python -c "import pycdlib" 2>&1
    if ($LASTEXITCODE -ne 0) { throw "pycdlib absent" }
} catch {
    Write-Host "ERREUR: pycdlib non installe."
    Write-Host "Lancez : python -m pip install pycdlib"
    exit 1
}
Write-Host "Python + pycdlib detectes."

function New-UserData {
    param([string]$Template, [string]$IpPlaceholder, [string]$Ip)
    $content = Get-Content $Template -Raw -Encoding UTF8
    $content = $content -replace "__SSH_PUBLIC_KEY__", $SshPubKey
    $content = $content -replace "__VM_USER__",        $VmUser
    $content = $content -replace $IpPlaceholder,       $Ip
    $content = $content -replace "__PREFIX__",          $Prefix
    $content = $content -replace "__GATEWAY__",         $Gateway
    return $content
}

$vms = @(
    @{ Name="vm1"; Template="vm1-user-data.yaml"; IpPH="__VM1_IP__"; Ip=$Vm1Ip },
    @{ Name="vm2"; Template="vm2-user-data.yaml"; IpPH="__VM2_IP__"; Ip=$Vm2Ip },
    @{ Name="vm3"; Template="vm3-user-data.yaml"; IpPH="__VM3_IP__"; Ip=$Vm3Ip }
)

Write-Host ""
Write-Host "[1/2] Generation des fichiers user-data et meta-data..."

foreach ($vm in $vms) {
    $templatePath = Join-Path $CloudInitDir $vm.Template
    $userData     = New-UserData -Template $templatePath -IpPlaceholder $vm.IpPH -Ip $vm.Ip
    $udPath       = Join-Path $SeedsDir "$($vm.Name)-user-data"
    [System.IO.File]::WriteAllText($udPath, $userData, $Utf8NoBom)
    Write-Host "  [OK] $($vm.Name) user-data"

    $metaPath    = Join-Path $SeedsDir "$($vm.Name)-meta-data"
    $metaContent = "instance-id: $($vm.Name)" + "`n" + "local-hostname: taskflow-$($vm.Name)"
    [System.IO.File]::WriteAllText($metaPath, $metaContent, $Utf8NoBom)
    Write-Host "  [OK] $($vm.Name) meta-data"

    $netTemplate = Join-Path $CloudInitDir "network-config.yaml"
    $netContent  = Get-Content $netTemplate -Raw -Encoding UTF8
    $netContent  = $netContent -replace "__IP__",     $vm.Ip
    $netContent  = $netContent -replace "__PREFIX__", $Prefix
    $ncPath      = Join-Path $SeedsDir "$($vm.Name)-network-config"
    [System.IO.File]::WriteAllText($ncPath, $netContent, $Utf8NoBom)
    Write-Host "  [OK] $($vm.Name) network-config"
}

Write-Host ""
Write-Host "[2/2] Creation des seed ISOs via Python (pycdlib)..."

foreach ($vm in $vms) {
    $vmName  = $vm.Name
    $udPath  = Join-Path $SeedsDir "$vmName-user-data"
    $mdPath  = Join-Path $SeedsDir "$vmName-meta-data"
    $isoPath = Join-Path $SeedsDir "$vmName-seed.iso"
    $ncPath  = Join-Path $SeedsDir "$vmName-network-config"

    python $PythonScript $udPath $mdPath $isoPath $ncPath
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERREUR: Echec creation ISO pour $vmName"
        exit 1
    }
}

Write-Host ""
Write-Host "Tous les seed ISOs sont prets dans :"
Write-Host "  $SeedsDir"
Write-Host ""
Write-Host "Etape suivante (depuis le dossier infra/) :"
Write-Host "  terraform init"
Write-Host "  terraform apply"
