# Protocolo de transferencia Cursor ↔ Antigravity

**Fecha:** 2026-11-17
**Estado:** activo
**Motivo:** Cursor, Antigravity y VS Code continúan sobre la misma carpeta oficial, sin crear copias ni worktrees.
**Evidencia:** `docs/PROJECT_STATE.md` y `GOVERNANCE_BRANCH_MAP.md`; comprobar siempre Git al retomar.
**Alcance:** handoff operativo.
**Commit relacionado:** `chore/opex-ai-agents-v1`

## Principios
1. La verdad está en **Git + docs versionados**, no en la memoria del chat.
2. Única carpeta habitual: `E:\opexLider`, rama `feature/opex-dev-unified`; un escritor por archivo.
3. No editar el mismo archivo desde dos IDEs a la vez.

## Checklist de handoff
1. `git status -sb` y `git rev-parse HEAD` en el worktree de origen.
2. Listar archivos dirty; no dejar WIP sin documentar.
3. Actualizar o citar `docs/ai/PAGE_STATUS_00_19.md` / informe en `docs/ai/reports/`.
4. En destino: abrir la misma carpeta oficial, comprobar rama/HEAD y cambios pendientes; consultar remotos sin cambiar de rama automáticamente.
5. Releer `AGENTS.md`, `.agents/rules/*` y las skills en `.agents/skills/` (`opex-architecture-review`, `opex-3d-flow-production`).
6. Confirmar el estado de cada página en `docs/ai/PAGE_STATUS_00_19.md`. El freeze no se confirma con una regla fija «00/01 congeladas, 02 experimental».

## Mapa de agentes
| Cursor (`.agents/agents/`) | Antigravity |
| --- | --- |
| `opex-architect` | Skill `opex-architecture-review` (equivalente; no duplicar lógica divergente) |
| `opex-pedagogy` / art / engineer / quality | Contratos en `.agents/agents/`. Arte, ingeniería y calidad operan bajo `opex-3d-flow-production` |
| `opex-3d-flow-production` | Skill en `.agents/skills/opex-3d-flow-production/`. Carril A por defecto; Carril B solo con ADR |
| Director | Chat principal + GOV-01 |

## Prohibido en handoff
Push/merge/deploy automáticos; reset destructivo; asumir que `integration` incluye 00–02 3D.
