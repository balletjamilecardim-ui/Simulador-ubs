# Project memory

## Product intent & audience

- "Simulador UBS": 2D educational game simulating a primary-care (APS/UBS) doctor's clinical workflow in Brazil, for training in anamnesis, physical exam, diagnosis, and conduta.
- Architecture: `GameShell.tsx` provides 7-area tab navigation (Atendimentos, Equipe de saúde, Vínculo e acompanhamento, Território e visitas, Ações coletivas, Registros, Progressão e conquistas). "Atendimentos" embeds the unchanged clinical game (map, reception, prontuário).
- Clinical core loop: splash "Missão APS" + character creation → reception (5 patients) → patient walks to office → clinical record (anamnesis, physical exam, diagnosis, conduta, orientações) → 100-point case scoring → conditional notification form → educational end screen → next patient.
- Etapa 2 (completed): consultations fully integrated with central UBS state, including 5-criteria evaluation and cross-professional task generation.

## Brand personality & voice

- Educational, friendly, cartoon tone (Cartoon 2D visual style).
- End screens and panels use accessible, plain explanatory language in pt-BR.

## Visual design & UX direction

- Fixed top tab bar for the 7 areas; UBS overview panel reachable by clicking the unit name (top-left).
- HUD inside the game stays minimal; no decorative buttons — panels only show real state data and working actions.
- When the game is embedded in the shell, its internal header is hidden to avoid duplication.
- End screen uses horizontal performance bars for the 5 criteria plus final 0–100 score.

## Decisions, constraints & rationale

- Framework: Vite + React; typecheck and build must pass.
- Etapa 2 decisions:
  - Prontuário flow is strictly gated: conduta options only open after diagnosis is chosen; new mandatory "Orientações ao paciente" tab (last step) opens after conduta; notification form (when case has one) now appears in the orientações step. Diagnosis stays hidden until conclusion.
  - Evaluation uses 5 weighted criteria (Anamnese, Exame físico, Raciocínio clínico, Conduta, Orientações ao paciente) via a shared evaluate function; only case-relevant questions/exam systems count — unnecessary requests give no bonus.
  - On case finish: consultation recorded with score + 5 criteria; atendimentos total and Pontos de Cuidado updated by decision quality; cases needing return (José, Camila, Raimundo and any case flagged) generate a return reminder and enter "acompanhamento" (Vínculo e acompanhamento); tasks for other professionals (ACS, enfermagem, CAPS etc.) auto-created and shown in a new "Tarefas da equipe" section of TeamPanel.
- Central unit state persisted via `src/state/ubsState.ts` / `useUbsState.ts`: patients + histories, atendimentos, equipe, pendências, visitas, ações coletivas, registros, PC, fase, conquistas; achievements evaluated over this state.
- Explicitly not present: stock/RENAME, timers, case unlocking, 10-demand monthly limit, consequence-based case returns.
- Key files: `GameShell.tsx`, `GameScreen.tsx`, `RecordModal.tsx`, `App.tsx`, `state/ubsState.ts`, `state/useUbsState.ts`, `panels/OverviewPanel.tsx`, `panels/AreaPanels.tsx`. Game files reused, not rewritten; Etapa 2 modified only RecordModal, GameScreen, GameShell, ubsState, AreaPanels — no new files, interface/characters/map intact.
- Attendant record types require an `id` field; all creation sites must supply it.

## Open questions & assumptions

- Confirm the user wants the management shell kept (earlier "clinical-only core" request appears superseded).
- Notification form triggering rules are conditional per case — confirm exact rules if issues arise.
- Achievement thresholds may need tuning now that PC accrual depends on the 5-criteria quality rather than raw completion.