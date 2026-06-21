<#
.SYNOPSIS
  Cree (ou recree) une VM VirtualBox pour TaskFlow via VBoxManage.

.DESCRIPTION
  Appele par Terraform (null_resource + provisioner local-exec).
  Idempotent : si une VM du meme nom existe deja, elle est detruite puis recreee.

.EXAMPLE
  .\tf_create_vm.ps1 -VmName "taskflow-vm1-proxy" `
                     -OvaPath "C:\...\ubuntu-22.04.ova" `
                     -SeedIso "C:\...\vm1-seed.iso" `
                     -HostOnly "VirtualBox Host-Only Ethernet Adapter #3"
#>
param(
    [Parameter(Mandatory)][string] $VmName,
    [Parameter(Mandatory)][string] $OvaPath,
    [Parameter(Mandatory)][string] $SeedIso,
    [Parameter(Mandatory)][string] $HostOnly,
    [int]    $MemoryMb = 2048,
    [int]    $Cpus     = 2,
    [string] $VBox     = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $VBox))    { Write-Error "VBoxManage introuvable : $VBox"; exit 1 }
if (-not (Test-Path $OvaPath)) { Write-Error "OVA introuvable : $OvaPath"; exit 1 }
if (-not (Test-Path $SeedIso)) { Write-Error "Seed ISO introuvable : $SeedIso (lancez d'abord prepare.ps1)"; exit 1 }

function Invoke-VBox { & $VBox @args; if ($LASTEXITCODE -ne 0) { throw "VBoxManage a echoue : $args" } }

$exists = & $VBox list vms 2>$null | Select-String -Pattern ([regex]::Escape("`"$VmName`""))
if ($exists) {
    Write-Host "[$VmName] VM existante detectee - suppression..."
    & $VBox controlvm $VmName poweroff 2>$null
    Start-Sleep -Seconds 2
    & $VBox unregistervm $VmName --delete 2>$null
}

Write-Host "[$VmName] [1/5] Import de l'OVA..."
$prev = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& $VBox import $OvaPath --vsys 0 --vmname $VmName
$code = $LASTEXITCODE
$ErrorActionPreference = $prev
if ($code -ne 0) { throw "[$VmName] Echec de l'import OVA (code $code)" }

Write-Host "[$VmName] [2/5] Configuration hardware ($MemoryMb MB, $Cpus vCPU)..."
Invoke-VBox modifyvm $VmName --memory $MemoryMb --cpus $Cpus --audio none

Write-Host "[$VmName] [3/5] Configuration reseau (NAT + Host-Only)..."
Invoke-VBox modifyvm $VmName --nic1 nat --nictype1 82545EM
Invoke-VBox modifyvm $VmName --nic2 hostonly --nictype2 82545EM --hostonlyadapter2 $HostOnly

Write-Host "[$VmName] [4/5] Attachement du seed ISO cloud-init..."
Invoke-VBox storageattach $VmName --storagectl "IDE" --port 1 --device 0 --type dvddrive --medium $SeedIso

Write-Host "[$VmName] [5/5] Demarrage (headless)..."
Invoke-VBox startvm $VmName --type headless

Write-Host "[$VmName] OK - VM creee et demarree. cloud-init configure l'IP/SSH (~2-3 min)."
exit 0
