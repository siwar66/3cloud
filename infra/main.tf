terraform {
  required_version = ">= 1.5"
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.0"
    }
  }
}

locals {
  ssh_pub_key = trimspace(file(pathexpand(var.ssh_public_key_path)))

  scripts_dir = abspath("${path.module}/scripts")
  seeds_dir   = abspath("${path.module}/cloud-init/seeds")
  ova_path    = abspath(pathexpand(var.ubuntu_ova_path))

  vms = {
    proxy = {
      name     = "taskflow-vm1-proxy"
      ip       = var.ip_proxy
      seed_iso = abspath("${path.module}/cloud-init/seeds/vm1-seed.iso")
    }
    app = {
      name     = "taskflow-vm2-app"
      ip       = var.ip_app
      seed_iso = abspath("${path.module}/cloud-init/seeds/vm2-seed.iso")
    }
    db = {
      name     = "taskflow-vm3-db"
      ip       = var.ip_db
      seed_iso = abspath("${path.module}/cloud-init/seeds/vm3-seed.iso")
    }
  }
}

resource "null_resource" "seed_isos" {
  triggers = {
    vm1_ip = var.ip_proxy
    vm2_ip = var.ip_app
    vm3_ip = var.ip_db
    pubkey = local.ssh_pub_key
  }

  provisioner "local-exec" {
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${local.scripts_dir}/prepare.ps1 -SshPubKey '${local.ssh_pub_key}' -Vm1Ip '${var.ip_proxy}' -Vm2Ip '${var.ip_app}' -Vm3Ip '${var.ip_db}' -Gateway '${var.network_gateway}' -Prefix '${var.network_prefix}' -VmUser '${var.vm_user}'"
  }
}

resource "null_resource" "vm1_proxy" {
  triggers = {
    vm_name     = local.vms.proxy.name
    seed_iso    = local.vms.proxy.seed_iso
    ova_path    = local.ova_path
    host_only   = var.vbox_host_only_interface
    memory      = var.vm_memory_mb
    cpus        = var.vm_cpus
    scripts_dir = local.scripts_dir
    vbox        = var.vboxmanage_path
  }

  provisioner "local-exec" {
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${self.triggers.scripts_dir}/tf_create_vm.ps1 -VmName '${self.triggers.vm_name}' -OvaPath '${self.triggers.ova_path}' -SeedIso '${self.triggers.seed_iso}' -HostOnly '${self.triggers.host_only}' -MemoryMb ${self.triggers.memory} -Cpus ${self.triggers.cpus} -VBox '${self.triggers.vbox}'"
  }

  provisioner "local-exec" {
    when        = destroy
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${self.triggers.scripts_dir}/tf_destroy_vm.ps1 -VmName '${self.triggers.vm_name}' -VBox '${self.triggers.vbox}'"
  }

  depends_on = [null_resource.seed_isos]
}

resource "null_resource" "vm2_app" {
  triggers = {
    vm_name     = local.vms.app.name
    seed_iso    = local.vms.app.seed_iso
    ova_path    = local.ova_path
    host_only   = var.vbox_host_only_interface
    memory      = var.vm_memory_mb
    cpus        = var.vm_cpus
    scripts_dir = local.scripts_dir
    vbox        = var.vboxmanage_path
  }

  provisioner "local-exec" {
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${self.triggers.scripts_dir}/tf_create_vm.ps1 -VmName '${self.triggers.vm_name}' -OvaPath '${self.triggers.ova_path}' -SeedIso '${self.triggers.seed_iso}' -HostOnly '${self.triggers.host_only}' -MemoryMb ${self.triggers.memory} -Cpus ${self.triggers.cpus} -VBox '${self.triggers.vbox}'"
  }

  provisioner "local-exec" {
    when        = destroy
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${self.triggers.scripts_dir}/tf_destroy_vm.ps1 -VmName '${self.triggers.vm_name}' -VBox '${self.triggers.vbox}'"
  }

  depends_on = [null_resource.seed_isos, null_resource.vm1_proxy]
}

resource "null_resource" "vm3_db" {
  triggers = {
    vm_name     = local.vms.db.name
    seed_iso    = local.vms.db.seed_iso
    ova_path    = local.ova_path
    host_only   = var.vbox_host_only_interface
    memory      = var.vm_memory_mb
    cpus        = var.vm_cpus
    scripts_dir = local.scripts_dir
    vbox        = var.vboxmanage_path
  }

  provisioner "local-exec" {
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${self.triggers.scripts_dir}/tf_create_vm.ps1 -VmName '${self.triggers.vm_name}' -OvaPath '${self.triggers.ova_path}' -SeedIso '${self.triggers.seed_iso}' -HostOnly '${self.triggers.host_only}' -MemoryMb ${self.triggers.memory} -Cpus ${self.triggers.cpus} -VBox '${self.triggers.vbox}'"
  }

  provisioner "local-exec" {
    when        = destroy
    interpreter = ["PowerShell", "-ExecutionPolicy", "Bypass", "-Command"]
    command     = "${self.triggers.scripts_dir}/tf_destroy_vm.ps1 -VmName '${self.triggers.vm_name}' -VBox '${self.triggers.vbox}'"
  }

  depends_on = [null_resource.seed_isos, null_resource.vm2_app]
}
