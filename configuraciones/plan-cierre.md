# Configuraciones Cisco de cierre — previstas, no ejecutadas

Aplicar desde consola con respaldo previo. Verificar sintaxis IOS y puertos reales mediante CDP y la topología. Guardar únicamente después de pruebas. No modificar los enlaces L3 ni Po1 existentes.

## Centro de datos
En DSW1-HQ, e2/1 y e2/3; en DSW2-HQ, e1/2 y e2/2. En SW-DC1, e2/1 y e1/2; en SW-DC2, e2/3 y e2/2. Confirmar CDP antes de aplicar.

```ios
conf t
vlan 60
 name SERVIDORES
vlan 99
 name GESTION
vlan 666
 name ESTACIONAMIENTO
vlan 999
 name NATIVA
exit
! Aplicar a cada interfaz de uplink confirmada
interface <UPLINK>
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 60,99,999
 switchport nonegotiate
 no shutdown
exit
```
En los DSW, Root Guard solo hacia switches de acceso/DC (no Po1 ni uplink L3). En los SW-DC, no IP routing, rapid-pvst, SVI 99 .74/.75 /26 y default-gateway 172.16.25.65. Puerto de servidor a confirmar físicamente:
```ios
interface <PUERTO-SERVIDOR>
 switchport mode access
 switchport access vlan 60
 spanning-tree portfast
 spanning-tree bpduguard enable
 no shutdown
```
## SSHv2 y ACL VTY
Crear una ACL de origen, sin cerrar la consola. Para routers usar IP de administración alcanzable; en R-ISP limitar gestión a red de administración autorizada, si existe. El ejemplo incluye TI y gestión de sedes; verificar requisitos y máscaras.
```ios
ip domain-name nexored.com.do
username <ADMIN> privilege 15 secret <SECRETO-UNICO>
enable secret <SECRETO-UNICO-DISTINTO>
service password-encryption
crypto key generate rsa modulus 2048
ip ssh version 2
ip access-list standard VTY-GESTION
 permit 172.16.24.0 0.0.0.255
 permit 172.16.25.64 0.0.0.63
 permit 172.16.46.0 0.0.0.255
 permit 172.16.47.32 0.0.0.31
 permit 172.16.49.128 0.0.0.31
 permit 172.16.49.160 0.0.0.15
 deny any log
exit
banner motd #Acceso exclusivo autorizado - NexoRed#
line console 0
 exec-timeout 10 0
 logging synchronous
exit
line vty 0 4
 login local
 transport input ssh
 access-class VTY-GESTION in
 exec-timeout 10 0
exit
```
Verificar si existen VTY 5–15 y aplicar igual; confirmar SSH desde TI antes de guardar. AAA RADIUS se configura y valida después de que .25.14 esté operativo; conservar cuenta local y consola. Usar `aaa authentication login default group radius local` solo después de definir servidor y probar fallback; sintaxis RADIUS depende de IOS.

## Protección de acceso
```ios
interface <PUERTO-PC>
 switchport mode access
 switchport port-security
 switchport port-security maximum 1
 switchport port-security mac-address sticky
 switchport port-security violation restrict
 spanning-tree portfast
 spanning-tree bpduguard enable
exit
interface <PUERTO-SIN-USO-CONFIRMADO>
 switchport mode access
 switchport access vlan 666
 shutdown
exit
```
No aplicar Port Security máximo 1 a enlaces con teléfono y PC sin ajustar el máximo; no apagar interfaces sin verificar el cableado PNETLab. En distribución usar `spanning-tree guard root` en downlinks comprobados. Validar comportamiento de RSTP. DHCP Snooping: `ip dhcp snooping`, `ip dhcp snooping vlan <VLAN-DHCP>` y `ip dhcp snooping trust` solo en puertos legítimos de retorno DHCP; revisar Option 82 con Kea/IOS. DAI: `ip arp inspection vlan <VLAN-DHCP>` y confianza restringida en infraestructura; para IP estáticas preparar ACL ARP o excluir hasta migración. No habilitar DAI sin bindings/ACL válidos.

## ACL y NAT estática
Políticas propuestas: permitir DNS UDP/TCP 53 hacia .10, DHCP relay UDP 67/68 hacia .11, HTTP/HTTPS a .12, correo según puertos autorizados, NFS solo a usuarios autorizados y RADIUS solo desde equipos de red; restringir VTY a TI/gestión y proteger VLAN 60. Aplicar ACL extendida cerca del origen después de aprobar matriz exacta. Conservar tráfico legítimo de VPN/OSPF. Para web, .3 es broadcast del enlace /30. Propuesta IP libre .17/32 (confirmar):
```ios
! R-ISP
ip route 129.0.0.17 255.255.255.255 129.0.0.2
! R-HQ: redirigir solo web HTTP/HTTPS (NAT estática de puertos)
ip nat inside source static tcp 172.16.25.12 80 129.0.0.17 80
ip nat inside source static tcp 172.16.25.12 443 129.0.0.17 443
```
No ejecutar hasta confirmar dirección no usada, versión IOS, y requisito NAT 1:1 o publicación selectiva. Si la rúbrica exige 1:1, usar NAT estática de dirección y ACL externa restrictiva para no publicar otros servicios. Probar desde red ISP y verificar traducciones.

## Gestión y QoS
Preparar NTP y logging hacia 172.16.25.15, SNMPv3 con usuario y secretos únicos, TFTP desde equipo autorizado, ACL de gestión. Ejemplo: `ntp server 172.16.25.15`, `logging host 172.16.25.15`. Probar después de Ubuntu. Para voz clasificar DSCP EF y aplicar política LLQ de salida WAN, tras determinar ancho de banda real simulado. Ejemplo de diseño: `class-map match-any VOZ`, `match ip dscp ef`, `policy-map WAN-QOS`, `class VOZ`, `priority percent 20`; confirmar soporte y dimensionamiento. No aplicar políticas que degraden las VPN o el resto del tráfico.

## Verificación antes de cerrar
`show interfaces trunk`, `show standby brief`, `show track 1`, `show spanning-tree root`, `show etherchannel summary`, `show ip ospf neighbor`, `show ip route`, `show ip ssh`, `show access-lists`, `show port-security`, `show ip dhcp snooping`, `show ip arp inspection`, `show policy-map interface`. Exportar running-config de cada equipo y probar ping, traceroute, conmutación y acceso remoto. Estas instrucciones no son running-config verificadas.
