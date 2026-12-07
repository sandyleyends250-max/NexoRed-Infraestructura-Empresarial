# NexoRed — Proyecto Final ENSA / TI-203

ITLA | Grupo lunes 2 | Corte: 06/12/2026

Red empresarial multisede en PNETLab: Santo Domingo, Santiago y La Romana.

## Integrantes del equipo

| Nombre | Matrícula |
|---|---|
| Sandy Jose Ramirez Gonzalez | 2025-2182 |
| Dionisio Guarionex De la Rosa Abreu | 2025-2670 |
| Daphne Herrera Sterling | 2024-1821 |
| Sarahi Montero Mendez | 2025-0808 |

## Topología completa
![Topología completa de NexoRed](evidencias/01-topologia-completa/001-topologia-completa.webp)

## Documentación
- [Informe técnico y plan de cierre](docs/informe-tecnico.md)
- [Informe PDF con todas las capturas](docs/Informe_NexoRed_Tecnico.pdf)
- [Índice de 106 evidencias técnicas](evidencias/indice.csv)
- [Configuración Cisco prevista](configuraciones/plan-cierre.md)
- [Automatización de respaldos](automatizacion/README.md)

## Estado
- [x] WAN, VPN GRE/IPsec, OSPF y PAT verificados.
- [x] VLAN, troncales, HSRP y LACP de distribución configurados.
- [x] DHCP local Santiago y Oficina La Romana verificados.
- [ ] Centro de datos, Ubuntu, servicios y validaciones restantes.
- [ ] Endurecimiento Cisco, respaldo real, automatización y cotización.

## Evidencias por fase
- [Topología completa de NexoRed](evidencias/01-topologia-completa/) — figuras 001–001.
- [Preparación de imágenes IOS y capacidades del simulador](evidencias/02-laboratorio/) — figuras 002–012.
- [Construcción de la topología física en PNETLab](evidencias/03-topologia/) — figuras 013–021.
- [Configuración inicial HQ, CDP, VLAN, LACP, STP y HSRP](evidencias/04-hq-inicial/) — figuras 022–042.
- [Acceso nativo a PNETLab mediante VirtualBox y PuTTY](evidencias/05-acceso-pnet/) — figuras 043–048.
- [WAN, GRE/IPsec, OSPF, PAT y recuperación del enlace HQ](evidencias/06-wan-vpn-ospf/) — figuras 049–078.
- [Router-on-a-stick, LAN, DHCP y NAT de La Romana](evidencias/07-romana/) — figuras 079–085.
- [HSRP Tracking, conectividad y DHCP de Santiago](evidencias/08-santiago/) — figuras 086–094.
- [Ampliación LAN HQ y corrección de la asignación de equipos](evidencias/09-hq-final/) — figuras 095–106.

## Privacidad
Este paquete contiene capturas originales sin redacción y debe mantenerse privado hasta revisar claves y datos personales. Las configuraciones de cierre son propuestas, no evidencias de ejecución.
