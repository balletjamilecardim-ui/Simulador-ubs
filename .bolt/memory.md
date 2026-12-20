# Project memory

## Product intent & audience

- "Simulador UBS": 2D educational game simulating a primary-care (APS/UBS) doctor's clinical workflow in Brazil, for training in anamnesis, physical exam, diagnosis, and conduta.
- History is mixed: user first requested stripping to a clinical-only core (removing phases, XP, medals, stock, meters, etc.), but a later turn reintroduced and implemented a broader management layer around the game. The latest state (authoritative) includes the management shell again.
- Current architecture: `GameShell.tsx` provides 7-area tab navigation (Atendimentos, Equipe de saúde, Vínculo e acompanhamento, Território e visitas, Ações coletivas, Registros, Progressão e conquistas). The "Atendimentos" tab embeds the unchanged clinical game (map, reception, prontuário).
- Clinical core loop: splash "Missão APS" + character creation → reception (5 patients) → patient walks to office → clinical record (14 anamnesis categories, 8 physical exam systems) → 100-point case scoring → diagnosis search (max 3 attempts) → conduta → conditional lean notification form → educational end screen (disease explanation, conduta, missed items, suggestions) → next patient. Attended patients are just marked "resolvido".

## Brand personality & voice

- Educational, friendly, cartoon tone (Cartoon 2D visual style).
- End screens and panels use accessible, plain explanatory language in pt-BR.

## Visual design & UX direction

- Cartoon 2D style; character creation for doctor name/appearance.
- Fixed top tab bar for the 7 areas; UBS overview panel reachable by clicking the unit name (top-left) showing phase, Pontos de Cuidado, counts, and activity diary.
- HUD inside the game stays minimal; no decorative buttons — panels only show real state data and working actions (register visit, collective action, caderneta records).
- When the game is embedded in the shell, its internal header is hidden to avoid duplication.

## Decisions, constraints & rationale

- Framework: Vite + React; typecheck and build must pass.
- Central unit state ("quadro de dados") persisted in the browser via `src/state/ubsState.ts` / `useUbsState.ts`: patients + histories, atendimentos, equipe, pendências, visitas, ações coletivas, registros, PC, fase, conquistas.
- Game integrates with central state on case completion: score/notification recorded; chronic cases (hipertensão, TB, saúde mental) auto-enter "acompanhamento"; listening to team staff is logged; achievements evaluated over this state.
- Explicitly not present: stock/RENAME, timers, case unlocking, 10-demand monthly limit, consequence-based case returns.
- Key files: `GameShell.tsx`, `GameScreen.tsx`, `RecordModal.tsx`, `App.tsx`, `state/ubsState.ts`, `state/useUbsState.ts`, `panels/OverviewPanel.tsx`, `panels/AreaPanels.tsx`. Game files were reused, not rewritten.
- Preview-error fix history: duplicate inner variable declaration, accidentally removed main-container opening tag, and a missing `id` field on the atendimento record type were the causes; fixed and verified.

## Open questions & assumptions

- The prior "clinical-only core" request appears superseded by the reimplementation of the management shell — confirm if the user wants it kept.
- Notification form ("ficha de notificação enxuta") triggering rules are conditional per case — confirm exact rules if issues arise.
- Attendant record types now require an `id` field; ensure all creation sites supply it.