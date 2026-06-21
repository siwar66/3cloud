<#
.SYNOPSIS
  Cree les 3 VM VirtualBox pour TaskFlow via VBoxManage.
  Remplace "terraform apply" pour la creation des VM (provider terra-farm/virtualbox
  incompatible Windows). Les fichiers Terraform restent pour la documentation IaC.

.EXAMPLE
  .\create_vms.ps1
#>

$ErrorActionPreference = "Stop"
$VBOX = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"

# --- Configuration ---
$OVA        = Resolve-Path (Join-Path $PSScriptRoot "..\ubuntu-22.04.ova")
$SEEDS      = Resolve-Path (Join-Path $PSScriptRoot "..\cloud-init\seeds")
$HOSTONLY   = "VirtualBox Host-Only Ethernet Adapter #3"
$MEMORY_MB  = 2048
$CPUS       = 2

$VMS = @(
    @{ Name="taskflow-vm1-proxy"; Seed="$SEEDS\vm1-seed.iso" },
    @{ Name="taskflow-vm2-app";   Seed="$SEEDS\vm2-seed.iso" },
    @{ Name="taskflow-vm3-db";    Seed="$SEEDS\vm3-seed.iso" }
)

# --- Fonctions utilitaires ---
function vbox { & $VBOX @args; if ($LASTEXITCODE -ne 0) { throw "VBoxManage echoue : $args" } }

function Remove-VMIfExists {
    param([string]$Name)
    $exists = & $VBOX list vms 2>$null | Select-String -Pattern ([regex]::Escape("`"$Name`""))
    if ($exists) {
        Write-Host "  [NETTOYAGE] Suppression de $Name..."
        & $VBOX controlvm $Name poweroff 2>$null
        Start-Sleep -Seconds 2
        & $VBOX unregistervm $Name --delete 2>$null
    }
}

# --- Verification prerequis ---
Write-Host ""
Write-Host "=== Verification des prerequis ==="
if (-not (Test-Path $OVA))   { Write-Host "ERREUR: OVA introuvable : $OVA"; exit 1 }
if (-not (Test-Path $SEEDS)) { Write-Host "ERREUR: Dossier seeds introuvable : $SEEDS"; exit 1 }
foreach ($vm in $VMS) {
    if (-not (Test-Path $vm.Seed)) { Write-Host "ERREUR: ISO manquant : $($vm.Seed)"; exit 1 }
}
Write-Host "[OK] OVA : $OVA"
Write-Host "[OK] Seeds ISOs presents"

# --- Nettoyage des VMs existantes ---
Write-Host ""
Write-Host "=== Nettoyage des VMs existantes ==="
foreach ($vm in $VMS) { Remove-VMIfExists -Name $vm.Name }

# Supprimer aussi le residuel d'import OVA (nom par defaut dans l'OVA)
$existing = & $VBOX list vms 2>$null
$existing | Select-String "ubuntu-jammy|cloudimg" | ForEach-Object {
    $name = ($_ -replace '"([^"]+)".*', '$1').Trim()
    Write-Host "  [NETTOYAGE] Residuel OVA : $name"
    & $VBOX controlvm $name poweroff 2>$null
    Start-Sleep -Seconds 1
    & $VBOX unregistervm $name --delete 2>$null
}

# --- Creation des VMs ---
Write-Host ""
Write-Host "=== Creation des 3 VM (sequentielle) ==="

foreach ($vm in $VMS) {
    $name = $vm.Name
    $seed = $vm.Seed

    Write-Host ""
    Write-Host "--- $name ---"

    # 1. Importer l'OVA
    Write-Host "  [1/5] Import OVA..."
    # Ne pas utiliser 2>&1 sur VBoxManage : PowerShell 5.1 wraps stderr en NativeCommandError
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    & $VBOX import $OVA --vsys 0 --vmname $name
    $exitCode = $LASTEXITCODE
    $ErrorActionPreference = $prev
    if ($exitCode -ne 0) {
        Write-Host "  ERREUR import (code $exitCode)"
        exit 1
    }
    Write-Host "  [OK] Import termine"

    # 2. Configurer memoire et CPU
    Write-Host "  [2/5] Configuration hardware..."
    vbox modifyvm $name --memory $MEMORY_MB --cpus $CPUS --audio none
    Write-Host "  [OK] $MEMORY_MB MB RAM, $CPUS vCPU"

    # 3. Configurer les adaptateurs reseau
    Write-Host "  [3/5] Configuration reseau..."
    # Adapter 1 : NAT
    vbox modifyvm $name --nic1 nat --nictype1 82545EM
    # Adapter 2 : Host-Only
    vbox modifyvm $name --nic2 hostonly --nictype2 82545EM --hostonlyadapter2 $HOSTONLY
    Write-Host "  [OK] NAT + Host-Only ($HOSTONLY)"

    # 4. Attacher le seed ISO en lecteur optique
    Write-Host "  [4/5] Attachement seed ISO..."
    # L'OVA cree deja un controleur IDE -- utiliser port 1 device 0 (secondaire maitre)
    vbox storageattach $name --storagectl "IDE" --port 1 --device 0 --type dvddrive --medium $seed
    Write-Host "  [OK] ISO attache : $seed"

    # 5. Demarrer la VM en mode headless
    Write-Host "  [5/5] Demarrage..."
    vbox startvm $name --type headless
    Write-Host "  [OK] $name demarre (headless)"

    # Pause entre les VMs
    Start-Sleep -Seconds 5
}

# --- Resultat final ---
Write-Host ""
Write-Host "=== Toutes les VM sont creees et demarrees ==="
& $VBOX list runningvms | Select-String "taskflow"

Write-Host ""
Write-Host "Attendre 3-5 minutes que cloud-init configure les VM, puis verifier SSH :"
Write-Host "  ssh ubuntu@192.168.100.10  (VM1 proxy)"
Write-Host "  ssh ubuntu@192.168.100.20  (VM2 app)"
Write-Host "  ssh ubuntu@192.168.100.30  (VM3 db)"
Write-Host ""
Write-Host "Ensuite lancer Ansible depuis WSL2 :"
Write-Host "  wsl"
Write-Host "  cd /mnt/c/chemin/vers/3cloud/ansible"
Write-Host "  ansible-playbook site.yml -e 'postgres_password=MonMotDePasse' -e 'jwt_secret=\$(openssl rand -hex 32)'"
