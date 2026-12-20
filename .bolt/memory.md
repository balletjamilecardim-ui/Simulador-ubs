# Project memory

## Product intent & audience

- "Simulador UBS": 2D educational game simulating a primary-care (APS/UBS) doctor's clinical workflow in Brazil, for training in anamnesis, physical exam, diagnosis, and conduta.
- Recently stripped to a clinical-only core: all progress/indicators/management layers removed per user request (phases, XP, medals, stock/RENAME, bond/team meters, SUS form counter, ICSAPs, collective actions, PAM, home visits as mechanics, team meetings, monthly closing, localStorage progress persistence).
- Core loop preserved: splash "Missão APS" + character creation → reception (5 patients, "Pacientes" tab) → patient walks to office (well-framed, name above head) → clinical record → 100-point case scoring → diagnosis search (max 3 attempts) → conduta → lean notification form (when applicable) → educational end screen (disease explanation, conduta, what was missed, suggestions) → next patient. Completed patients are just marked as attended; no case re-entry mechanics.

## Brand personality & voice

- Educational, friendly, cartoon tone (Cartoon 2D visual style).
- Educational end screens use accessible explanatory language.

## Visual design & UX direction

- Cartoon 2D style throughout; character creation for doctor name/appearance (persisted in localStorage — acceptable).
- HUD intentionally minimal: no resource meters or management buttons.
- In-game navigation: reception with patient list tab, patient movement/offset into consultório, in-record tabs/sections for 14 anamnesis categories and 8 physical exam systems, UBS exams, diagnosis attempts, conduta selection, notification form.

## Decisions, constraints & rationale

- Framework: Vite + React; typecheck and build pass.
- Explicitly removed/deleted: campaign phase modules, achievements/medals, collective actions panel, home-visit mechanic, stock management/replenishment, progress-between-months storage, XP/"Pontos de Cuidado", case unlocking, 10-demand monthly limit, territorial pendências, consequence-based case returns.
- Patient queue is always the 5 original patients; "resolvido" marking replaces progression tracking.
- Only localStorage persistence kept: doctor name/appearance.

## Open questions & assumptions

- Assumed character creation persistence is fine to keep (user only banned progress/phase/achievement persistence).
- Notification form ("ficha de notificação enxuta") kept conditionally per case — confirm exact triggering rules if issues arise.