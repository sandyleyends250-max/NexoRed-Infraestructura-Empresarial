# NexoRed | Soluciones Empresariales

**Informe técnico de implementación y plan de cierre**

Instituto Tecnológico de las Américas (ITLA) · Centro de Excelencia de Redes y Seguridad · Proyecto Final ENSA / TI-203 · Profesor Onel Luis Pelegrino · Grupo lunes 2 · 6 de diciembre de 2026.

## Integrantes del equipo

| Nombre | Matrícula |
|---|---|
| Sandy Jose Ramirez Gonzalez | 2025-2182 |
| Dionisio Guarionex De la Rosa Abreu | 2025-2670 |
| Daphne Herrera Sterling | 2024-1821 |
| Sarahi Montero Mendez | 2025-0808 |

## 1. Resumen ejecutivo
NexoRed es una integradora dominicana de soluciones de conectividad y seguridad. El proyecto reproduce en PNETLab una empresa de ventas y servicios con 2,000 empleados en Santo Domingo, 1,200 en Santiago y 200 en La Romana. El objetivo es una red jerárquica, segura, redundante y administrable, dimensionada para crecer 40 % en cinco años.

Se implementaron el direccionamiento VLSM, el núcleo colapsado de HQ, las LAN departamentales, los enlaces WAN, el enrutamiento OSPF multiárea, las VPN GRE sobre IPsec y PAT en las tres sedes. Las pruebas de consola demuestran comunicación entre sedes, conectividad inter-VLAN en muestras representativas y salida al Internet simulado. Santiago y La Romana cuentan con DHCP local; HQ tiene relay configurado hacia el servidor central previsto. El centro de datos y el endurecimiento final aún requieren aplicación y comprobación.

**Alcance de la evidencia:** 106 capturas técnicas y salidas de consola del trabajo entre el 4 y el 6 de diciembre (hora local). Las secciones de cierre describen una solución técnicamente diseñada, no resultados de ejecución. No se inventan capturas, estados, fechas de pruebas ni concesiones. La entrega del repositorio, el archivo de topología y las running-config finales requiere exportación real.

## 2. Identidad empresarial
**Nombre:** NexoRed Soluciones Empresariales. **Dominio de laboratorio:** nexored.com.do (no se verificó su registro público). **Eslogan:** Conectamos empresas, protegemos su futuro.

**Misión:** ofrecer soluciones tecnológicas que mejoren conectividad, seguridad y eficiencia operativa. **Visión:** ser una empresa líder en República Dominicana en redes empresariales y ciberseguridad. **Valores:** responsabilidad, innovación, seguridad, trabajo en equipo, compromiso y confianza.


## 3. Arquitectura e inventario
La sede central utiliza núcleo colapsado redundante (DSW1-HQ y DSW2-HQ), seis switches de acceso (ASW-A1 a A6) y dos switches de acceso de centro de datos (SW-DC1 y SW-DC2). Santiago usa dos multicapa y cuatro switches de acceso con doble uplink. La Romana usa R-ROM con router-on-a-stick y dos switches unidos por LACP. R-ISP simula el proveedor de Internet. Las sucursales se conectan mediante túneles al hub R-HQ; el tráfico STI-ROM atraviesa HQ.

| Sede | Routers | Multicapa | Switches acceso/DC |
|---|---:|---:|---:|
| ISP | 1 | 0 | 0 |
| HQ | 1 | 2 | 8 |
| STI | 1 | 2 | 4 |
| ROM | 1 | 0 | 2 |
| Total | 4 | 4 | 14 |

Son 22 nodos Cisco. Los clientes VPCS representan los departamentos; no se simula cada empleado. La topología completa actualizada se presenta en la portada y la figura 001. Las etapas de construcción se documentan en las figuras 013–021, 039 y 103. Los nombres de algunos nodos VPCS en el lienzo aún difieren de sus nombres internos corregidos; véase la tabla de clientes HQ. Los servidores Ubuntu se prevén como dos VM; la guía propone seis servidores lógicos, por lo que la consolidación requiere justificar aislamiento, capacidad y disponibilidad.

## 4. Direccionamiento VLSM
El plan del grupo usa 172.16.0.0/16 (forma canónica del bloque privado asignado) y 129.0.0.0/27 como WAN de laboratorio. No se deben anunciar estas direcciones públicas reales en Internet. El escenario utiliza bloques resumibles y no solapados; la sumarización efectiva OSPF no se afirma sin evidencia.

| Bloque | Subred |
|---|---|
| HQ | 172.16.0.0/19 |
| Santiago | 172.16.32.0/20 |
| La Romana | 172.16.48.0/22 |
| VPN | 172.16.252.0/28 reservado |
| WAN simulada | 129.0.0.0/27 |

### 4.1 Santo Domingo (HQ)
| VLAN / función | Red CIDR | Gateway | Hosts útiles |
|---|---|---|---:|
| 10 Call Center | 172.16.0.0/21 | 172.16.0.1 | 2046 |
| 15 Voz | 172.16.8.0/21 | 172.16.8.1 | 2046 |
| 20 Ventas | 172.16.16.0/22 | 172.16.16.1 | 1022 |
| 30 Administración | 172.16.20.0/23 | 172.16.20.1 | 510 |
| 40 Gerencia | 172.16.22.0/24 | 172.16.22.1 | 254 |
| 45 RR. HH. | 172.16.23.0/24 | 172.16.23.1 | 254 |
| 50 TI | 172.16.24.0/24 | 172.16.24.1 | 254 |
| 55 Operaciones | 172.16.26.0/24 | 172.16.26.1 | 254 |
| 60 Servidores | 172.16.25.0/27 | 172.16.25.1 | 30 |
| 99 Gestión | 172.16.25.64/26 | 172.16.25.65 | 62 |

DSW1/DSW2 usan segunda y tercera IP utilizable; en gestión son .66 y .67. VLAN 666 (estacionamiento) y 999 (nativa) no llevan IP. El reparto de empleados de Gerencia/RR. HH. y Operaciones debe documentarse para demostrar el 40 % por departamento. La guía original agrupa Gerencia/RR. HH.; se separaron en dos /24 con 508 hosts útiles totales.

### 4.2 Santiago (STI)
| VLAN / función | Red CIDR | Gateway | Hosts útiles |
|---|---|---|---:|
| 10 Call Center | 172.16.32.0/22 | 172.16.32.1 | 1022 |
| 15 Voz | 172.16.36.0/22 | 172.16.36.1 | 1022 |
| 20 Ventas | 172.16.40.0/22 | 172.16.40.1 | 1022 |
| 30 Administración | 172.16.44.0/23 | 172.16.44.1 | 510 |
| 40 TI | 172.16.46.0/24 | 172.16.46.1 | 254 |
| 99 Gestión | 172.16.47.32/27 | 172.16.47.33 | 30 |

La máscara /27 de gestión se toma de la plantilla y del gateway .33; confirmar en running-config final. DSW1/DSW2 usan segunda y tercera IP útil (.34/.35 en gestión).

### 4.3 La Romana (ROM)
| VLAN / función | Red CIDR | Gateway | Hosts útiles |
|---|---|---|---:|
| 10 Oficina general | 172.16.48.0/24 | 172.16.48.1 | 254 |
| 20 Ventas | 172.16.49.0/25 | 172.16.49.1 | 126 |
| 30 TI | 172.16.49.128/27 | 172.16.49.129 | 30 |
| 99 Gestión | 172.16.49.160/28 | 172.16.49.161 | 14 |

Se utiliza el direccionamiento observado en R-ROM y sus pools DHCP, que difiere de la propuesta WAN inicial. La máscara de gestión /28 deriva de la guía y del gateway; verificar la running-config.

### 4.4 Enlaces de capa 3
| Enlace | Subred | Extremos |
|---|---|---|
| ISP–HQ | 129.0.0.0/30 | .1 / .2 |
| ISP–STI | 129.0.0.4/30 | .5 / .6 |
| ISP–ROM | 129.0.0.8/30 | .9 / .10 |
| HQ–DSW1 | 172.16.31.0/30 | .1 / .2 |
| HQ–DSW2 | 172.16.31.4/30 | .5 / .6 |
| STI–DSW1 | 172.16.47.0/30 | .1 / .2 |
| STI–DSW2 | 172.16.47.4/30 | .5 / .6 |
| HQ–STI VPN | 172.16.252.0/30 | .1 / .2 |
| HQ–ROM VPN | 172.16.252.4/30 | .5 / .6 |

Loopbacks /32: HQ 172.16.31.255, STI 172.16.47.255 y ROM 172.16.51.255. Internet simulado: 8.8.8.8. La propuesta inicial menciona 129.0.0.16/32, pero las pruebas vigentes usan 8.8.8.8 según la consigna.

## 5. Implementación de capa 2 y alta disponibilidad
Las VLAN departamentales se transportan en troncales 802.1Q con listas explícitas y nativa 999. LACP Po1 une los multicapa HQ por e0/1 y e0/2; STI por e1/0 y e1/1. En ROM Po1 usa e0/1 y e0/2. Las salidas Po1(SU) y puertos (P) confirman agregación de capa 2 activa. Rapid PVST+ evita bucles y permite distribuir el puente raíz según VLAN. Los enlaces alternos en BLK son esperados.

| Sede | DSW1 activo / raíz | DSW2 activo / raíz |
|---|---|---|
| HQ | 10, 20, 40, 50, 60 | 15, 30, 45, 55, 99 |
| STI | 10, 20, 40 | 15, 30, 99 |

HSRP v2 con preempt utiliza prioridad 110 para el activo preferido y 100 para el respaldo. El tracking de enlace L3 hacia el router disminuye la prioridad en 20 cuando el protocolo de línea falla; el otro multicapa puede tomar el gateway. En HQ las diez SVI estaban up/up y ambos DSW confirmaron HSRP, tracking y raíces STP. En STI se verificaron seis grupos HSRP y tracking; la prueba de fallo integral todavía falta. El 4 de diciembre se observó recuperación ICMP tras una conmutación HSRP con cinco timeouts, sin medición certificada de duración. En ROM el gateway es único: no existe HSRP, por lo que el router es punto único de fallo.

### 5.1 Mapa de uplinks HQ
| Destino | DSW1-HQ | DSW2-HQ |
|---|---|---|
| R-HQ (L3) | e0/0 | e0/0 |
| Po1 | e0/1–2 | e0/1–2 |
| ASW-A1 | e0/3 | e0/3 |
| ASW-A2 | e1/0 | e1/1 |
| ASW-A3 | e1/2 | e1/0 |
| ASW-A4 | e2/0 | e2/0 |
| ASW-A5 | e2/2 | e2/1 |
| ASW-A6 | e1/3 | e1/3 |
| SW-DC1 (pendiente) | e2/1 | e1/2 |
| SW-DC2 (pendiente) | e2/3 | e2/2 |

### 5.2 Clientes HQ
| Cliente | Puerto de acceso | VLAN | IP estática |
|---|---|---:|---|
| HQ-CC | ASW-A1 e0/0 | 10 | 172.16.0.10 |
| HQ-VEN | ASW-A2 e0/0 | 20 | 172.16.16.10 |
| HQ-ADM | ASW-A3 e0/0 | 30 | 172.16.20.10 |
| HQ-GER | ASW-A4 e0/0 | 40 | 172.16.22.10 |
| HQ-RH | ASW-A5 e0/0 | 45 | 172.16.23.10 |
| HQ-TI | ASW-A6 e0/0 | 50 | 172.16.24.10 |
| HQ-OPS | ASW-A6 e0/1 | 55 | 172.16.26.10 |

Gestión ASW-A1 a A6: 172.16.25.68 a .73. Los tres últimos clientes fueron identificados por MAC 0050.7966.681b, 0050.7966.681c y 0050.7966.6824, respectivamente. Las figuras 104–106 muestran ping exitoso a sus gateways tras corregir nombres e IP. Falta repetir los ping entre esas tres estaciones y HQ-CC, y probar voz con un cliente representativo.

## 6. WAN, OSPF, VPN y NAT
**OSPFv2 proceso 1:** área 0 en HQ y ambos túneles; área 1 en los enlaces de Santiago y área 2 en La Romana. R-STI y R-ROM actúan como ABR; R-HQ conecta el núcleo con el borde y origina la ruta por defecto. Los túneles usan tipo point-to-point, costo observado 10000; los enlaces Ethernet usan broadcast, elección DR/BDR y costo 100. Se observó autenticación criptográfica MD5, vecinos FULL y rutas O/ O IA. Las rutas por defecto OSPF externas tipo 1 se comprobaron en ambos multicapa HQ y STI. El costo alto de los túneles distingue el camino WAN del local; las interfaces de usuario deben ser pasivas. Confirmar router ID manual y configuración completa mediante exportación.

**GRE sobre IPsec:** GRE permite transportar multicast y OSPF por un túnel lógico, mientras IPsec protege el tráfico. La propuesta WAN utiliza IKE, AES-256, SHA-256 y DH 14; verificar los algoritmos negociados con las SA definitivas. R-HQ mostró cuatro asociaciones QM_IDLE y los dos túneles con 10 paquetes cifrados/descifrados cada uno, cero errores de envío/recepción (figuras 055–057). La comunicación entre loopbacks y túneles se comprobó mediante ping y rutas.

**PAT:** en cada borde, la ACL NAT-PAT excluye destinos privados corporativos y permite la traducción de tráfico externo. Se observó HQ 172.16.0.10 → 129.0.0.2, STI 172.16.32.10 → 129.0.0.6, ROM 172.16.48.20 → 129.0.0.10 hacia 8.8.8.8. Las figuras 071–072, 085 y 089 muestran traducciones. La respuesta a 8.8.8.8 corresponde al ISP simulado, no a navegación real por Internet.

| Alternativa WAN | Ventaja | Limitación |
|---|---|---|
| MPLS | SLA y QoS gestionadas | Costo y dependencia del proveedor |
| Metro Ethernet | Alta capacidad y baja latencia | Cobertura geográfica y costo de acceso |
| VPN sobre Internet | Flexibilidad y menor costo relativo | Variabilidad de latencia y gestión de cifrado |

Se selecciona VPN sobre Internet por su adecuación al laboratorio multisede y capacidad de cifrar tráfico. Los costos comerciales reales no se cotizaron; la comparación es cualitativa.

## 7. DHCP y servicios actuales
En Santiago, DSW1-STI y DSW2-STI disponen de cinco pools cada uno con rangos disjuntos. Entregan el mismo gateway HSRP, DNS 172.16.25.10, dominio nexored.com.do y lease de siete días. No existe sincronización de leases: la redundancia se obtiene por división de ámbito. DSW2 asignó Ventas, Administración y TI; luego Call Center renovó en DSW1. Los conflictos DHCP estaban vacíos. Los .0 intermedios de redes /22 y /23 son hosts válidos.

| VLAN STI | Rango DSW1 | Rango DSW2 |
|---|---|---|
| 10 | 172.16.32.20–33.255 | 172.16.34.0–35.254 |
| 15 | 172.16.36.20–37.255 | 172.16.38.0–39.254 |
| 20 | 172.16.40.20–41.255 | 172.16.42.0–43.254 |
| 30 | 172.16.44.20–44.255 | 172.16.45.0–45.254 |
| 40 | 172.16.46.20–46.127 | 172.16.46.128–46.254 |

| Cliente | IP observada al cierre | Estado |
|---|---|---|
| STI-CC | 172.16.32.21/22 | DHCP renovado; ping a Ventas |
| STI-VEN | 172.16.42.0/22 | DHCP DSW2; gateway y sedes |
| STI-ADM | 172.16.45.0/23 | DHCP DSW2 |
| STI-TI | 172.16.46.128/24 | DHCP DSW2 |
| ROM-OFI | 172.16.48.20/24 | DHCP R-ROM y sedes |

R-ROM tiene tres pools (Oficina, Ventas, TI), sin conflictos observados. Solo se confirmó concesión de Oficina; probar Ventas y TI con DHCP. HQ tiene ip helper-address 172.16.25.11 en ocho VLAN de usuarios; los VPCS aún usan IP estática. DNS aparece como opción DHCP, pero no se ha probado resolución de nombres.

## 8. Bitácora y resultados de pruebas
| Incidencia | Diagnóstico y resolución |
|---|---|
| Imagen IOS / consola | Revisión de capacidades IOS; uso de PNETLab y consola nativa |
| Native VLAN mismatch | Troncales con nativa 999; STP recuperó consistencia |
| HSRP VLAN 20 duplicada | Grupo 0 no coincidía con 20; se alineó y pasó a Standby |
| HSRP DSW1 sin SVI | Se reconstituyeron SVI y grupos; estado Active/Standby confirmado |
| PNET sin acceso directo | NAT/host-only; PNET accesible por 192.168.56.101 y PuTTY |
| OSPF EXSTART HQ | Ping directo fallaba y ARP no se resolvía; tras intervención se recuperaron ping y FULL. Causa raíz exacta no demostrada |
| STI-CC sin respuesta | IP cambió tras DHCP; nueva IP .32.21 y ping hacia Ventas exitoso |
| HQ-RH/TI/OPS sin gateway | MAC y puerto mostraron nombres/IP en VLAN equivocadas; reasignación corrigió gateway |

| Prueba | Resultado documentado |
|---|---|
| HQ ↔ STI / ROM (túneles) | Ping bidireccional 5/5 |
| HQ hacia loopbacks STI / ROM | Ping 5/5 |
| OSPF vecinos HQ/STI/ROM | FULL tras recuperación |
| IPsec ambos túneles | 10 encap/decap por túnel, 0 errores al observar |
| HQ-CC → HQ-ADM y HQ-GER | Respuesta después del primer timeout |
| HQ-CC → STI-CC y ROM-OFI | Respuesta ICMP |
| ROM-OFI → HQ-CC y HQ-VEN | Respuesta ICMP |
| STI-VEN → HQ-CC y ROM-OFI | Respuesta ICMP |
| HQ-RH, HQ-TI, HQ-OPS → gateway | Respuestas ICMP tras corregir IP |
| HQ/STI/ROM → 8.8.8.8 | Respuesta ICMP y PAT observado |
| DHCP STI respaldo | DSW2 asignó tres VLAN; DSW1 renovó Call Center |
| DHCP ROM | Oficina recibe .48.20/24 |

Los primeros timeouts aislados son compatibles con resolución ARP, pero no prueban por sí solos la causa. No se reporta latencia media de toda la red porque las pruebas fueron puntuales. Pendientes: matriz completa extremo a extremo, traceroute, pruebas de tráfico permitido/denegado, conmutación HSRP/tracking/LACP y servicios centrales.

## 9. Diseño final del centro de datos (por ejecutar)
SW-DC1 y SW-DC2 permanecen como switches Cisco. Sus uplinks redundantes deben transportar 60,99,999; no se agrupan enlaces hacia DSW independientes en un mismo LACP. Los servidores Ubuntu se conectarán a puertos access VLAN 60 con PortFast/BPDU Guard. Direcciones de gestión propuestas: SW-DC1 172.16.25.74 y SW-DC2 .75, /26, gateway .65.

| Servicio lógico | IP propuesta | Plataforma |
|---|---|---|
| DNS | 172.16.25.10 | Ubuntu 1: BIND9 |
| DHCP HQ | 172.16.25.11 | Ubuntu 1: Kea |
| Web | 172.16.25.12 | Ubuntu 2: Apache/Nginx |
| Correo | 172.16.25.13 | Ubuntu 2: Postfix/Dovecot |
| NFS/RADIUS | 172.16.25.14 | Ubuntu 1: NFS + FreeRADIUS |
| NTP/Syslog/SNMP/TFTP | 172.16.25.15 | Ubuntu 2: Chrony/rsyslog/SNMP/TFTP |

Todos los servicios usan /27 y gateway .25.1; cada Ubuntu puede usar varias IP locales o contenedores separados. La distribución de dos VM y seis servicios lógicos es una decisión de diseño pendiente de validación académica; si se exige aislamiento por VM, desplegar seis instancias. DNS debe resolver nexored.com.do y www.nexored.com.do; DHCP central requiere ocho scopes HQ, reserva de infraestructura, dominio y DNS. Correo y NFS/RADIUS requieren cuentas por integrante. Monitoreo, registros y TFTP deben probarse desde los Cisco.

## 10. Cierre Cisco y seguridad (configuración prevista)
La infraestructura que puede cerrarse antes de instalar Ubuntu incluye troncales DC, gestión, SSHv2, usuario local de respaldo, banner, timeouts, Root Guard en downlinks de distribución, Port Security en puertos de usuarios, VLAN 666 y shutdown de puertos sin uso, DHCP Snooping y DAI, ACL nombradas, QoS y preparación de NAT estática. AAA, NTP, Syslog, SNMP y TFTP se pueden preparar con las IP definidas, pero su validación requiere servidores activos. Consultar configuraciones de cierre en el repositorio; no deben aplicarse en bloque sin validar interfaces y compatibilidad IOS.

| Control | Política de diseño |
|---|---|
| SSH / AAA | SSHv2, RSA, usuario local de emergencia, RADIUS y fallback local |
| VTY | ACL estándar que permita solo TI y gestión de las tres sedes |
| Port Security | MAC sticky, máximo 1 para PC; adaptar a puerto con teléfono |
| DHCP Snooping | Solo confiar en uplinks/puertos hacia DHCP legítimo; activar tras validar DORA |
| DAI | Validar ARP con bindings; hosts estáticos requieren ACL ARP o estrategia explícita |
| STP | Rapid PVST+, Root Guard en downlinks de distribución; BPDU Guard en acceso |
| DTP / estacionamiento | Troncales explícitas nonegotiate; puertos sin uso VLAN 666 y shutdown |
| ACL inter-VLAN | Permitir flujos de negocio, DNS y DHCP; restringir gestión y servicios internos |
| NAT estática web | Publicar HTTP/HTTPS solo tras confirmar IP libre y ruta de ISP |
| QoS | Clasificar voz DSCP EF, LLQ en salida WAN; dimensionar reserva de ancho de banda |

La red usa /30 en WAN HQ, por lo que 129.0.0.3 es broadcast y no puede ser la IP pública web. Se propone reservar 129.0.0.17/32 y enrutarla desde R-ISP hacia 129.0.0.2; confirmar disponibilidad antes de habilitar NAT. Si el IOS no soporta DAI/QoS/algún comando, documentar la limitación real con salida de consola y diseño previsto, tal como permite la guía.

## 11. Matriz de cumplimiento ENSA
| Módulo / requisito | Estado al 06/12/2026 |
|---|---|
| 1 Conceptos OSPF | Verificado en muestras; justificación incluida |
| 2 Configuración multiárea | Vecindades FULL, rutas y default verificadas |
| 3 Seguridad de red | Parcial: STP de acceso; resto diseñado |
| 4 Conceptos ACL | Diseño de políticas incluido; matriz específica por aprobar |
| 5 Configuración ACL IPv4 | ACL NAT verificada; ACL de seguridad por aplicar |
| 6 NAT IPv4 | PAT verificado; NAT estática web prevista |
| 7 WAN | VPN seleccionada; comparación cualitativa |
| 8 VPN/IPsec | Dos túneles verificados mediante SA y ping |
| 9 QoS | Diseño EF/LLQ; falta configuración/prueba |
| 10 Administración | CDP verificado; NTP/Syslog/SNMP/TFTP pendientes |
| 11 Diseño de red | VLSM y topología; falta cotización y validación completa de crecimiento |
| 12 Troubleshooting | Bitácora documentada; prueba de defensa pendiente |
| 13 Virtualización | Diseño 2 VM/6 servicios; falta instalación y justificación final |
| 14 Automatización | Script de respaldo preparado; ejecución real pendiente |

## 12. Criterios de aceptación y entrega
- Completar troncales y gestión DC; confirmar VLAN 60 desde ambas VM.
- Aplicar seguridad por bloques, preservando acceso de consola; verificar AAA, ACL y DAI después de levantar Ubuntu.
- Validar DHCP de ocho VLAN HQ, tres ROM, cinco STI incluyendo voz; probar DNS, HTTP/HTTPS, correo, NFS/RADIUS y monitoreo.
- Validar HSRP/tracking, caída de un miembro LACP, recuperación OSPF y accesibilidad intersede con ping y traceroute; guardar evidencia antes/después.
- Exportar topología PNETLab y running-config reales de los 22 Cisco; ejecutar el script de automatización y adjuntar su salida.
- Completar cotización con modelos, cantidades, licencias, cableado, mano de obra, soporte e ITBIS aplicable; no se fabrican precios.
- Preparar defensa técnica de 20–25 minutos.

## 13. Conclusión
El avance comprobado demuestra una infraestructura multisede funcional, con redundancia de distribución, transporte cifrado y salida simulada por PAT. La red de acceso de las tres sedes está avanzada y las incidencias identificadas se atendieron con diagnóstico por capas. El principal trabajo pendiente corresponde al centro de datos, seguridad, servicios y validación final; completar estas tareas será necesario para declarar el proyecto concluido según la rúbrica ENSA. El informe contiene la fase final redactada y planificada, sin presentar resultados todavía inexistentes como hechos.

## 14. Referencias y evidencias
- ITLA. (2026). Proyecto Final ENSA – Red Empresarial Multisede (TI-203, 2026-C3). Guía del profesor Onel Luis Pelegrino, pp. 1–13.
- NexoRed. (2026). Propuesta de empresa. Documento del grupo, pp. 1–5.
- NexoRed. (2026). Show_running_config_NexoRed_v3. Documento de diseño WAN, pp. 1–9; no equivale a running-config exportada final.
- Capturas y transcripciones de PNETLab y PuTTY, 4–6 de diciembre de 2026 (hora local). Anexo de 106 figuras.
- Repositorio de referencia indicado por ITLA: https://github.com/Marializ1r/PRODUCTO-1--GRUPO-6. Se pudo consultar la raíz, no el contenido de la carpeta anidada; se adoptó una organización propia por módulos, evidencias y configuraciones.

**Aviso de publicación:** las capturas son originales y pueden mostrar claves de laboratorio o nombres personales. El paquete es para revisión privada; antes de publicar en GitHub, redactar secretos/datos personales y rotar claves. No se ha creado ni publicado un repositorio remoto.
