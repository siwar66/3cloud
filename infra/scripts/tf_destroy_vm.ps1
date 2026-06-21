<#
.SYNOPSIS
  Detruit UNE VM VirtualBox TaskFlow via VBoxManage.

.DESCRIPTION
  Appele par Terraform sur `terraform destroy` (provisioner local-exec when=destroy).
  Idempotent : ne fait rien si la VM n'existe pas. Ne fait jamais echouer le destroy.

.EXAMPLE
  .\tf_destroy_vm.ps1 -VmName "taskflow-vm1-proxy"
#>
param(
    [Parameter(Mandatory)][string] $VmName,
    [string] $VBox = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"
)

$ErrorActionPreference = "SilentlyContinue"

if (-not (Test-Path $VBox)) {
    Write-Host "[$VmName] VBoxManage introuvable - rien a detruire."
    exit 0
}

$exists = & $VBox list vms 2>$null | Select-String -Pattern ([regex]::Escape("`"$VmName`""))
if (-not $exists) {
    Write-Host "[$VmName] deja absente."
    exit 0
}

Write-Host "[$VmName] Arret et suppression (disques inclus)..."
& $VBox controlvm $VmName poweroff 2>$null
Start-Sleep -Seconds 2
& $VBox unregistervm $VmName --delete 2>$null
Write-Host "[$VmName] supprimee."
exit 0
