# TaskFlow — Projet Cloud Computing

Application de gestion de tâches déployée sur 3 machines virtuelles VirtualBox avec Terraform et Ansible.

```
Navigateur → VM1 Nginx (192.168.100.10)
                ├── /      → VM2 Next.js  :3000
                └── /api/  → VM2 Node.js  :5000 → VM3 PostgreSQL :5432
```

## Prérequis

- VirtualBox 7.0+
- Terraform 1.5+
- WSL2 avec Ubuntu 22.04
- Ansible (via WSL2) : `pip install ansible`
- Image Ubuntu Cloud : `jammy-server-cloudimg-amd64.ova`

## Déploiement

**1. Générer une clé SSH**

```powershell
ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\id_ed25519"
```

**2. Créer l'interface réseau Host-Only dans VirtualBox**

VirtualBox → File → Tools → Network Manager → Create
- IPv4 : `192.168.100.1`
- Masque : `255.255.255.0`
- DHCP désactivé

**3. Configurer Terraform**

Modifier `infra/terraform.tfvars` avec le chemin de l'OVA et le nom de l'interface Host-Only.

**4. Générer les ISOs cloud-init et créer les VM**

```powershell
cd infra/scripts
$pubKey = Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub" -Raw
.\prepare.ps1 -SshPubKey $pubKey -Vm1Ip "192.168.100.10" -Vm2Ip "192.168.100.20" -Vm3Ip "192.168.100.30"
cd ..
terraform init && terraform apply
```

**5. Lancer Ansible**

```bash
cd ansible
ansible-playbook site.yml \
  -e "postgres_password=MOT_DE_PASSE" \
  -e "jwt_secret=$(openssl rand -hex 32)"
```

**6. Accéder à l'application**

Ouvrir `https://192.168.100.10` dans le navigateur. Le certificat est auto-signé, cliquer sur "Avancé" puis "Continuer".

## Structure

```
3cloud/
├── TaskFlow_front/        frontend Next.js
├── TaskFlow_backend/      backend Node.js
├── docker/                docker-compose par VM
├── nginx/                 configuration reverse proxy
├── infra/                 Terraform + scripts + cloud-init
└── ansible/               playbooks et rôles
```

## Commandes utiles

```bash
ssh ubuntu@192.168.100.20 "docker ps"
ssh ubuntu@192.168.100.20 "docker logs taskflow_backend -f"
ssh ubuntu@192.168.100.30 "docker logs taskflow_db -f"
```

Supprimer l'infrastructure :

```powershell
terraform destroy
```
