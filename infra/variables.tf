variable "ubuntu_ova_path" {
  description = "Chemin absolu vers l'OVA Ubuntu 22.04 Cloud"
  type        = string
}

variable "vbox_host_only_interface" {
  description = "Nom de l'interface Host-Only VirtualBox"
  type        = string
  default     = "VirtualBox Host-Only Ethernet Adapter"
}

variable "ssh_public_key_path" {
  description = "Chemin vers la clé publique SSH"
  type        = string
  default     = "~/.ssh/id_ed25519.pub"
}

variable "vboxmanage_path" {
  description = "Chemin vers VBoxManage.exe"
  type        = string
  default     = "C:\\Program Files\\Oracle\\VirtualBox\\VBoxManage.exe"
}

variable "vm_user" {
  description = "Nom d'utilisateur créé par cloud-init sur les VM"
  type        = string
  default     = "ubuntu"
}

variable "ip_proxy" {
  description = "IP de la VM1 (reverse proxy)"
  type        = string
  default     = "192.168.100.10"
}

variable "ip_app" {
  description = "IP de la VM2 (application)"
  type        = string
  default     = "192.168.100.20"
}

variable "ip_db" {
  description = "IP de la VM3 (base de données)"
  type        = string
  default     = "192.168.100.30"
}

variable "network_prefix" {
  description = "Préfixe CIDR du réseau privé"
  type        = string
  default     = "24"
}

variable "network_gateway" {
  description = "Passerelle du réseau host-only"
  type        = string
  default     = "192.168.100.1"
}

variable "vm_memory_mb" {
  description = "RAM par VM (en MiB)"
  type        = number
  default     = 2048
}

variable "vm_cpus" {
  description = "Nombre de vCPU par VM"
  type        = number
  default     = 2
}
