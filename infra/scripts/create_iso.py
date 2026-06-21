"""
create_iso.py – Genere un seed ISO cloud-init (format NoCloud) avec pycdlib.
Usage : python create_iso.py <user-data> <meta-data> <output.iso> [network-config]

Le 4e argument (network-config) est optionnel : s'il est fourni, il est ajoute
au seed sous le nom /network-config, channel officiel NoCloud pour la config
reseau netplan (le bloc `network:` dans user-data n'est PAS applique par cloud-init).
"""
import sys
from io import BytesIO
import pycdlib

def create_seed_iso(user_data_path, meta_data_path, iso_path, network_config_path=None):
    with open(user_data_path, "rb") as f:
        user_data = f.read()
    with open(meta_data_path, "rb") as f:
        meta_data = f.read()

    iso = pycdlib.PyCdlib()
    # Volume label "cidata" obligatoire pour le datasource NoCloud de cloud-init
    iso.new(interchange_level=3, joliet=3, rock_ridge="1.09", vol_ident="cidata")

    iso.add_fp(BytesIO(user_data), len(user_data),
               iso_path="/USERDATA;1",
               joliet_path="/user-data",
               rr_name="user-data")

    iso.add_fp(BytesIO(meta_data), len(meta_data),
               iso_path="/METADATA;1",
               joliet_path="/meta-data",
               rr_name="meta-data")

    if network_config_path:
        with open(network_config_path, "rb") as f:
            net_cfg = f.read()
        iso.add_fp(BytesIO(net_cfg), len(net_cfg),
                   iso_path="/NETCONFIG;1",
                   joliet_path="/network-config",
                   rr_name="network-config")

    iso.write(iso_path)
    iso.close()
    print(f"[OK] ISO cree : {iso_path}")

if __name__ == "__main__":
    if len(sys.argv) not in (4, 5):
        print("Usage: python create_iso.py <user-data> <meta-data> <output.iso> [network-config]")
        sys.exit(1)
    net = sys.argv[4] if len(sys.argv) == 5 else None
    create_seed_iso(sys.argv[1], sys.argv[2], sys.argv[3], net)
