# docs/ai — Contexto compartido para agentes

**Fecha:** 2026-11-14  
**Estado:** activo  
**Motivo:** Dar a Cursor/Antigravity un índice versionado sin duplicar `docs/PROJECT_STATE.md`.  
**Evidencia:** auditoría AI-TEAM-01 en worktree `opex-ai-agents-v1`.  
**Alcance:** documentación de orquestación; no cambia runtime.

Los agentes **no** comparten memoria automática. Deben leer estos archivos cuando apliquen.

## Documentos canónicos existentes (no duplicar)
| Documento | Rol |
| --- | --- |
| `docs/PRODUCT_VISION.md` | Visión y alcance de producto |
| `docs/TECH_ARCHITECTURE.md` | Arquitectura vigente; stack verificado en `3c4a595` |
| `docs/PROJECT_STATE.md` | Estado canónico de desarrollo, producción y continuidad |
| `docs/UX_PRESENTATION_STANDARD.md` | Responsive, zoom 100 %, presentación, DoD |

## Documentos AI (este directorio)
| Documento | Rol |
| --- | --- |
| `ARCHITECTURE_BOUNDARIES.md` | Límites reales entre componentes y motores |
| `adr/README.md` | Registro de decisiones arquitectónicas |
| `PAGE_STATUS_00_19.md` | Fuente única del estado de cada página (00–09 y bloque 10–19) |
| `APPROVAL_AND_FREEZE_POLICY.md` | Aprobación y congelación |
| `EDUCATIONAL_INTERACTION_GUIDE.md` | Guías de interacción educativa |
| `GOVERNANCE_BRANCH_MAP.md` | Mapa de ramas (corrige ambigüedad GOV-01) |
| `3D_PRODUCTION_STANDARD.md` | Pipeline de producción 3D |
| `3D_ASSETS_POLICY.md` | Modelos, licencias y optimización |
| `CURSOR_ANTIGRAVITY_HANDOFF.md` | Transferencia Cursor ↔ Antigravity |
| `reports/` | Informes de ejercicios (p. ej. delegación página 02) |

## Retomar desde cualquier IDE

Abrir `E:\opexLider`, verificar Git y leer `AGENTS.md` junto con el estado canónico. Las skills viven en `.agents/skills/` (`opex-architecture-review` y `opex-3d-flow-production`). Los cinco contratos viven en `.agents/agents/`. No se documenta otro árbol de adaptadores. Otro IDE puede leer esos markdown como documentación; eso no afirma que los ejecute como subagentes.

No crear nuevos agentes ni duplicar el contexto. Las referencias históricas del informe de delegación del 14 nov 2026 describen lo inspeccionado ese día, no el árbol vigente. El freeze se lee solo en `PAGE_STATUS_00_19.md`.
