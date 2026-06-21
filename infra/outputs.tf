output "vm1_proxy_ip" {
  description = "IP privée de VM1 (reverse proxy)"
  value       = var.ip_proxy
}

output "vm2_app_ip" {
  description = "IP privée de VM2 (application)"
  value       = var.ip_app
}

output "vm3_db_ip" {
  description = "IP privée de VM3 (base de données)"
  value       = var.ip_db
}

output "application_url" {
  description = "URL de l'application TaskFlow (via le reverse proxy)"
  value       = "https://${var.ip_proxy}"
}

output "ansible_inventory_hint" {
  description = "Commande Ansible à lancer après terraform apply"
  value       = "cd ../ansible && ansible-playbook -i inventory.yml site.yml"
}
