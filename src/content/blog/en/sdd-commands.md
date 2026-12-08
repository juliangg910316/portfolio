---
title: 'Spec-Driven Development (II): my 9 commands for working with AI agents'
description: 'The SDD workflow I learned at BIG school, adapted to Claude Code: what each /sdd-* command does and how I used it across the 14 specs of Studio Shaddai.'
date: 2026-12-08
tags: [AI, Spec-Driven Development, Claude Code, Flutter]
translationKey: comandos-sdd
---

In [part one](/en/blog/spec-driven-development/) I explained **why** I write a specification before asking an AI agent for code. This part is about the **how**: the commands I use every day, what each one does and why they are written the way they are.

The workflow comes from the course **«Desarrollo con IA: El Nuevo Programador»** (AI-assisted development: the new programmer) at [BIG school](https://thebigschool.com), taught by Brais Moure. The course built it with OpenCode; I adapted it to **Claude Code** and have kept refining it project by project. The examples in this article come from [Studio Shaddai](/en/proyectos/studio-shaddai/), a booking app for a nail salon on Android, iOS and Web, which now has **14 specs**: from the design system to bookings, the admin's schedule, notifications and store release.

## The idea in one sentence

First you define **what** the system must do; then **how**; and only at the end do you write the code. Each phase leaves a file the agent reads in the next one, and **no phase starts without my approval**.

Two ideas from the course stuck with me:

- **Spec-anchored**: the spec isn't thrown away once the code is done. It stays alive and it rules. If the code and the spec disagree, the code is wrong.
- **EARS** for requirements: fixed templates that make each requirement almost as verifiable as a test.

Two real requirements from Studio Shaddai's booking spec (translated):

```text
RF-2: IF no day in the booking window can be chosen, THEN THE SYSTEM
      says so with a message and a link to the salon's WhatsApp, instead of the calendar.
RF-6: WHEN someone else books or cancels a slot on the chosen date,
      THE SYSTEM updates the free times without reloading.
```

The `IF… THEN` forces you to think about errors before writing a single line of code. One sentence, one behaviour.

## The pieces of the project

Before the commands, this is what lives in the repository:

```text
studio-shaddai/
  CLAUDE.md                  ← project rules and architecture
  MEMORY.md                  ← current state: what's done and what's left
  docs/
    constitution.md          ← non-negotiable principles
    ESPECIFICACION.md        ← product vision and shared requirements
  specs/
    005-reservas/
      spec.md  plan.md  tasks.md
  .claude/skills/
    sdd/SKILL.md             ← the workflow, templates and rules
    sdd-spec/SKILL.md        ← one command per phase (sdd-plan, sdd-tasks…)
```

The difference between the **skill** and the **commands** matters:

- The **skill** `sdd` holds the knowledge: the phases, the spec template, the task format, the rules for statuses. The agent loads it on its own whenever it touches anything inside `specs/`.
- The **commands** are the buttons. Each one starts a specific phase and **only I run them**: they have `disable-model-invocation: true`, so the agent never decides on its own to move on to the next phase.

Every `spec.md`, `plan.md` and `tasks.md` starts with a `Estado: borrador | aprobada | implementada` line (draft, approved, implemented). It only becomes `aprobada` when I say so in the conversation, and each phase checks that the previous one is approved. It's a simple rule, but it prevents the most expensive mistake with an agent: getting ahead of you.

## The commands, one by one

| Command | Phase | Output |
| --- | --- | --- |
| `/sdd-constitution` | Constitution | `docs/constitution.md` |
| `/sdd-spec 005-reservas idea…` | Specification | `spec.md` |
| `/sdd-clarify 005-reservas` | Clarification | List of issues (changes nothing) |
| `/sdd-plan 005-reservas` | Technical plan | `plan.md` |
| `/sdd-tasks 005-reservas` | Tasks | `tasks.md` |
| `/sdd-implement 005-reservas T3` | Implementation | Code and tests for one task |
| `/sdd-validate 005-reservas` | Validation | Verdict, requirement by requirement |
| `/sdd-change 005-reservas requirement…` | Maintenance | Updated spec |
| `/sdd-status 005-reservas` | Orientation | Current phase and next step |

### `/sdd-constitution`: the rules that aren't up for debate

It runs once per project. The agent reads the project rules and the code, and proposes around six **short, verifiable** principles. Studio Shaddai's are:

- **Minimal stack**: Flutter, Firebase, Riverpod and go_router. No new dependency without my approval.
- **The spec rules**: every change goes to the spec first, then to the plan, and only then to the code.
- **Separate layers**: only `lib/data/` talks to Firebase, and business rules (free slots, validations) are pure functions that take "now" as a parameter.
- **Tests as a gate**: tests first, and never real Firebase in a test.
- **Clients' data is sacred**: security lives in `firestore.rules`, never only in the UI.
- **Languages**: UI in Spanish and Portuguese, with no hard-coded strings in widgets.

It doesn't write the file until I approve it. If a spec, a plan or a task contradicts the constitution, the constitution wins.

### `/sdd-spec`: the interview

I pass the number and an initial idea: `/sdd-spec 005-reservas the client picks a day, time and service`.

The agent **never writes code**. It asks me questions **one at a time**, five at most, about edge cases, errors, navigation and what's out of scope. With my answers it writes the spec from a fixed template: context and goal, user stories, EARS requirements, non-functional requirements, edge cases, out of scope and done criteria.

Only the **what** and the **why**: no stack, no architecture, no file names. Anything it can't resolve is marked `[NECESITA ACLARACIÓN]` (needs clarification).

One question at a time sounds like a detail, but it changes the result a lot: when an agent fires ten questions at once, I answer fast and badly.

### `/sdd-clarify`: QA before any code exists

It reviews the spec the way a demanding QA engineer would and lists four things: ambiguities (requirements that can't be verified), contradictions (including with other specs), uncovered edge cases and conflicts with the constitution.

The key rule: **it only detects, it doesn't fix**, and it changes no files. I decide the fixes. If the agent fixes things on its own, you lose the chance to ask whether the problem was in the requirement or in my idea.

### `/sdd-plan`: the how, with justified decisions

If the spec isn't approved or still has open questions, it stops. If it is, it writes a plan with:

- **which part of the spec already exists** in the code (the plan builds on it instead of redoing it);
- files to create or change, respecting the layers;
- pure functions and the algorithm in pseudocode;
- screens on Web and on Android/iOS, Riverpod providers and routes;
- Firestore collections, compatibility with existing documents and security rules;
- technical decisions **with the rejected alternative**;
- which test covers each requirement.

Each part of the plan states which requirements (RF) it covers. So when I review the plan, I can check that none is missing.

### `/sdd-tasks`: slicing into 20-30 minute steps

It turns the plan into small tasks, in dependency order, each with its requirements, its tests and a checkable **"Done when:"** line. If there are more than ten, it suggests splitting the spec. This is the first booking task:

```markdown
- [ ] **T1. Salon time and booking window.** RF-1 to RF-3, RF-5
  - Tests: 23:30 in Curitiba is 02:30 UTC the next day; the window
    runs from today to today + 60 days; a blocked or closed day can't be chosen.
  - Done when: salon_time.dart and booking_window.dart pass the tests
    and import neither Flutter nor Firebase.
```

### `/sdd-implement`: one task, tests first, then stop

It's the only command that writes code, and it does **one task** only:

1. Write the tests and run them: **they must fail** (red).
2. Write the minimum code to make them pass (green). Moving on while red is forbidden.
3. If UI strings change, regenerate the translations.
4. `dart format`, `flutter analyze` with no warnings and `flutter test` green.
5. Tick the task in `tasks.md` and **stop**.

It also stops early if a test still fails after a reasonable attempt, if it needs to deviate from the plan or if a decision is missing. Firebase is never used for real in tests: repositories receive it through the constructor, and tests inject fakes.

Stopping after every task forces me to read each diff as if it were a teammate's pull request. It's slower than letting the agent run on, but a mistake stays in one task instead of spreading to the next five.

### `/sdd-validate`: the spec, requirement by requirement

It walks through the spec requirement by requirement and states which code satisfies it, which test covers it and whether it passes. What tests can't see (the UI) becomes a **manual walkthrough** with exact steps and the expected result: on the phone and in the browser, in light and dark mode, in Spanish and Portuguese, and on narrow and wide screens when the spec affects them.

**It fixes nothing**: it only gives a verdict. If I confirm it, the spec becomes `implementada`.

### `/sdd-change`: requirements change, the order doesn't

When I want to change something in a finished feature, I don't ask for the change in the code directly. `/sdd-change` updates the spec first (a new EARS requirement, edge cases, out of scope), sets it back to draft along with the plan and tasks, and shows me the diff. Then the cycle repeats: plan, tasks, implementation.

It's slower than saying "just change this", but the spec never falls behind the code. Months later, it's still the app's real documentation.

### `/sdd-status`: where did I leave off?

It reads the spec folder and `MEMORY.md`, and tells me in a few lines the current phase, the tasks done (x of y) and **the exact next command** to run. It changes nothing. It's the command I use most when I come back to a project after a few days.

## What I added to the course workflow

**A global product vision.** `docs/ESPECIFICACION.md` gathers the decisions, the roles, the data model and the **shared requirements** that apply to every spec (both languages, light and dark mode, the same features on Android, iOS and Web). That way each spec holds only its own requirements and doesn't repeat or contradict the others.

**Rules by topic.** The constitution says what isn't negotiable; the rules say how things are done. In [Rueda Viva](/en/proyectos/rueda-viva/) and the projects that came after it, they live in separate files under `.claude/rules/`: clean architecture, state management, dependency injection, Dart standards, testing, design and commits. The agent loads them without me asking in every prompt.

**Reviewers without context.** In Rueda Viva I have, on a branch, a variant of the commands (`/sdd-gf-*`) based on Google's *Elephant/Goldfish* model: clarification and validation are done by subagents that **only see the documents**, not the conversation. The idea is that if a reviewer with no context understands the spec, the implementing agent will too. I don't have enough data yet to draw conclusions.

## What I take away

- **The agent doesn't get ahead because it can't**: every phase checks the status of the previous one, and only I run the commands.
- **My work has shifted**: I now spend more time answering questions, reviewing plans and testing on the phone than fixing what the agent imagined.
- **The documentation keeps itself up to date**: specs, plans and tasks are the project's real history, with every requirement linked to its test.
- **It isn't bureaucracy if it's proportionate**: half a page of spec is enough for a simple screen. For a website like this portfolio I use something lighter, user stories with acceptance criteria and tests first, with no constitution and no EARS.

If you want to try it, don't start with all nine commands. Start with two: `/sdd-spec` with one question at a time, and `/sdd-implement` with tests first and an order to stop. You'll add the rest when you notice you need it.
