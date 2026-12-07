import csv
from pathlib import Path
from getpass import getpass
from netmiko import ConnectHandler

base = Path(__file__).resolve().parent
user = input("Usuario SSH: ")
password = getpass("Contraseña: ")
secret = getpass("Enable secret (vacío si no aplica): ")
output = base / "respaldos"
output.mkdir(exist_ok=True)
with (base / "inventario.csv").open() as f:
    for row in csv.DictReader(f):
        try:
            with ConnectHandler(device_type="cisco_ios", host=row["host"], username=user, password=password, secret=secret) as conn:
                if secret and not conn.check_enable_mode():
                    conn.enable()
                config = conn.send_command("show running-config", read_timeout=60)
                (output / (row["nombre"] + ".txt")).write_text(config, encoding="utf-8")
                print(row["nombre"], "respaldo obtenido")
        except Exception as exc:
            print(row["nombre"], "ERROR", type(exc).__name__)
