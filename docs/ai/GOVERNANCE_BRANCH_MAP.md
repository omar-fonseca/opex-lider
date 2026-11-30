# Mapa operativo de ramas y recuperación

**Fecha:** 2026-11-30. Estado canónico de producto: `../PROJECT_STATE.md`. Freeze: `PAGE_STATUS_00_19.md`.
**Verificación remota:** `git ls-remote --heads --tags origin` el 2026-11-30. No declara un despliegue Cloudflare.

| Referencia | SHA | Situación verificada |
| --- | --- | --- |
| `main` / `origin/main` | `0c189ddc5989007dcec583509c37bd5daec6172b` | Producción estable. No modificar. Head remoto presente. |
| `feature/opex-dev-unified` | `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c` | Tip vigente de desarrollo. 21 commits por delante de `main`. |
| Consolidación HARDENING-02 | `54922d6acf63f6593cd891f41eee0e3823bd75cc` | Histórica, no es el tip. Ancestro de unified. Tag `archive/2026-11-17/environment-consolidation-01`. |
| `cursor/opex-p03-art-integration-03` | `3c4a595a82a4d8c9f5f931c3ef1bb4f3ce2e364c` | Rama de entrega ya en fast-forward sobre unified. No operar sobre ella desde tareas posteriores salvo instrucción. |
| `integration/v1-interactive-book` | `ad478aaaa1aed03dcc3f9afb2b72be4aaa4288ce` | Histórica. En remoto solo como tag `archive/2026-11-17/integration-v1`, no como head. |
| `feature/page-01-ux-3d-02` | `cc5b168e429c45369b1d33a39a4c8cfd57f9dc10` | Base aprobada 00/01. Ancestro de unified. No es ancestro de `main`. |
| `feature/page-02-system-3d-01` | `032a31ce70b05b1e519935251bfe6c35dd9e9101` | WIP histórico. Tag `archive/2026-11-17/page-02-wip`. No es ancestro de unified. |
| `exp/visual-3d-04-poc` | `47337f5a4367ccab50ad69de60e09182f2a8446a` | Tag `archive/2026-11-17/page-04-3d-poc`. No es ancestro de unified. No integrar automáticamente. |
| `backup/initial-three-pages` | `3bfb5bdac39d624a2388829262b0f6670e9148c2` | Tag `archive/2026-11-17/initial-three-pages`. |

Heads remotos en esa consulta: solo `main`, `feature/opex-dev-unified` y `cursor/opex-p03-art-integration-03`.

## Reglas operativas

- Abrir `E:\opexLider`; verificar `git status -sb`, `git rev-parse HEAD`, `git branch -avv`, `git worktree list` y `git ls-remote --heads --tags origin`.
- No volver a `integration`, `refine_ui_ux_v2` ni carpetas antiguas para desarrollar.
- Conservar `main` y `feature/opex-dev-unified`. No retirar referencias exclusivas hasta verificar su recuperación remota. Los SHA históricos de la tabla ya tienen tag; eso no autoriza borrarlos en local ni declara que los worktrees de Windows se hayan retirado.
- No usar force ni mirror.
- Todo push exige autorización del usuario. No confundir la presencia de un head remoto con un despliegue Cloudflare: los disparadores de Workers Builds no se revalidaron en esta actualización.
- El freeze de cada página se lee en `PAGE_STATUS_00_19.md`, no en este mapa.
- La producción visual de la Página 04 en adelante sigue `.agents/skills/opex-3d-flow-production/SKILL.md`.

Los mapas de 2026-11-14 y la nota de entrada de HARDENING-02 quedan en el historial Git. El párrafo que decía que faltaban nueve commits en el remoto no describe el `ls-remote` del 2026-11-30.
