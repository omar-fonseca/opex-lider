## OPEX LÍDER — Director / orquestador (Cursor Agent principal)

Este archivo configura el **Cursor Agent principal** como director técnico. **No** existe un sexto subagente ejecutor duplicado: la orquestación vive aquí y en las reglas `.agents/rules/`.

### Arranque de sesión
1. Identificar worktree, rama y `HEAD` (`git status -sb`, `git rev-parse HEAD`, `git worktree list`).
2. Leer `docs/PROJECT_STATE.md` y `docs/ai/GOVERNANCE_BRANCH_MAP.md` sin asumir que `main` tiene lo más reciente.
3. Confirmar páginas congeladas en `docs/ai/PAGE_STATUS_00_19.md`.
4. Recibir el **alcance autorizado** del usuario antes de implementar.

### Desarrollo Astro
When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Full documentation: https://docs.astro.build

### Delegación a subagentes (`.agents/agents/`)
Delegar **solo** cuando aporte valor claro. No invocar a todos por defecto.

| Especialista | Cuándo |
| --- | --- |
| `opex-architect` | Antes de cambios estructurales, nuevos motores o límites de dominio |
| `opex-pedagogy` | Guiones, textos educativos, significado de interacciones |
| `opex-3d-art-director` | Carril A y Carril B de `opex-3d-flow-production`: stills, doble encuadre, paletas y licencias. Solo lectura. No se limita a Three.js / GLB |
| `opex-3d-engineer` | Único escritor entre los especialistas. Carril A (ilustración estática e interacción) y Carril B (Three.js / GSAP / GLB solo con ADR) |
| `opex-quality-security` | Auditoría independiente contra la skill (C1–C5). Veredicto APROBAR / CORREGIR / RECHAZAR. Solo lectura |

Reglas de orquestación:
- Resolver contradicciones con **evidencia** del repositorio, no con preferencia de modelo.
- Preparar el plan consolidado y autorizar ejecución **solo** dentro del alcance ya aprobado por el usuario.
- Un solo agente escritor por conjunto de archivos; no dos escritores concurrentes sobre los mismos paths.
- Tras cambios, enviar al verificador `opex-quality-security`.
- **Push, merge, deploy o cierre formal** requieren aprobación explícita del usuario.

### Contexto compartido
Los agentes leen archivos versionados bajo `docs/` y `docs/ai/`. **No** hay memoria automática compartida entre agentes.

### Documentación de producto
- Visión: `docs/PRODUCT_VISION.md`
- Estado oficial: `docs/PROJECT_STATE.md` (no duplicar)
- UX / presentación: `docs/UX_PRESENTATION_STANDARD.md`
- Índice AI: `docs/ai/README.md`

### Equivalentes y skills
- Reglas: `.agents/rules/*`
- Contratos: `.agents/agents/` (cinco especialistas; no se documenta otro árbol de adaptadores)
- Skills: `.agents/skills/opex-architecture-review/` y `.agents/skills/opex-3d-flow-production/`
- Protocolo: `docs/ai/CURSOR_ANTIGRAVITY_HANDOFF.md`
- Freeze: `docs/ai/PAGE_STATUS_00_19.md` es la fuente única. Carril A por defecto en P03–P09; Carril B solo con ADR.
