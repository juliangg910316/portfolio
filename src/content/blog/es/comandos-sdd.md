---
title: 'Spec-Driven Development (II): mis 9 comandos para trabajar con agentes de IA'
description: 'El flujo SDD que aprendí en BIG school, adaptado a Claude Code: qué hace cada comando /sdd-* y cómo lo usé en las 14 specs de Studio Shaddai.'
date: 2026-12-08
tags: [IA, Spec-Driven Development, Claude Code, Flutter]
translationKey: comandos-sdd
---

En [la primera parte](/blog/spec-driven-development/) conté **por qué** escribo una especificación antes de pedirle código a un agente de IA. Esta va del **cómo**: los comandos que uso cada día, qué hace cada uno y por qué están escritos así.

El flujo viene del curso **«Desarrollo con IA: El Nuevo Programador»** de [BIG school](https://thebigschool.com), impartido por Brais Moure. En el curso se montaba con OpenCode; yo lo adapté a **Claude Code** y lo he ido ajustando proyecto a proyecto. Los ejemplos de este artículo son de [Studio Shaddai](/proyectos/studio-shaddai/), una app de reservas para un salón de uñas en Android, iOS y Web, que lleva **14 specs**: desde el sistema de diseño hasta las reservas, la agenda de la administradora, las notificaciones y la publicación.

## La idea en una frase

Primero se define **qué** debe hacer el sistema; después, **cómo**; y al final se escribe el código. Cada fase deja un archivo que el agente lee en la siguiente, y **ninguna fase empieza sin mi aprobación**.

Del curso me quedé con dos ideas:

- **Spec-anchored**: la spec no se tira cuando el código está hecho. Sigue viva y manda. Si el código y la spec no coinciden, el que está mal es el código.
- **EARS** para los requisitos: plantillas fijas que convierten cada requisito en algo casi tan verificable como un test.

Dos requisitos reales de la spec de reservas de Studio Shaddai:

```text
RF-2: SI ningún día de la ventana de reserva se puede elegir, ENTONCES EL SISTEMA
      lo indica con un texto y el enlace a WhatsApp del salón, en lugar del calendario.
RF-6: CUANDO otra persona reserva o se cancela un turno de la fecha elegida,
      EL SISTEMA actualiza las horas libres sin recargar.
```

El `SI… ENTONCES` obliga a pensar en los errores antes de escribir una línea de código. Una frase, un comportamiento.

## Las piezas del proyecto

Antes de los comandos, esto es lo que hay en el repositorio:

```text
studio-shaddai/
  CLAUDE.md                  ← reglas del proyecto y arquitectura
  MEMORY.md                  ← estado actual: qué está hecho y qué falta
  docs/
    constitution.md          ← principios innegociables
    ESPECIFICACION.md        ← visión del producto y requisitos comunes
  specs/
    005-reservas/
      spec.md  plan.md  tasks.md
  .claude/skills/
    sdd/SKILL.md             ← el flujo, las plantillas y las reglas
    sdd-spec/SKILL.md        ← un comando por fase (sdd-plan, sdd-tasks…)
```

La diferencia entre la **skill** y los **comandos** es importante:

- La **skill** `sdd` contiene el conocimiento: las fases, la plantilla de la spec, el formato de las tareas, las reglas de los estados. El agente la carga sola cada vez que toca algo dentro de `specs/`.
- Los **comandos** son los botones. Cada uno lanza una fase concreta y **solo los ejecuto yo**: llevan `disable-model-invocation: true`, así que el agente nunca decide por su cuenta pasar a la siguiente fase.

Cada `spec.md`, `plan.md` y `tasks.md` empieza con una línea `Estado: borrador | aprobada | implementada`. Solo pasa a `aprobada` cuando yo lo digo en la conversación, y cada fase comprueba que la anterior lo esté. Es una regla simple, pero evita el error más caro con un agente: que se adelante.

## Los comandos, uno por uno

| Comando | Fase | Qué produce |
| --- | --- | --- |
| `/sdd-constitution` | Constitución | `docs/constitution.md` |
| `/sdd-spec 005-reservas idea…` | Especificación | `spec.md` |
| `/sdd-clarify 005-reservas` | Clarificación | Lista de problemas (no toca nada) |
| `/sdd-plan 005-reservas` | Plan técnico | `plan.md` |
| `/sdd-tasks 005-reservas` | Tareas | `tasks.md` |
| `/sdd-implement 005-reservas T3` | Implementación | Código y tests de una tarea |
| `/sdd-validate 005-reservas` | Validación | Veredicto RF por RF |
| `/sdd-change 005-reservas requisito…` | Mantenimiento | Spec actualizada |
| `/sdd-status 005-reservas` | Orientación | Fase actual y siguiente paso |

### `/sdd-constitution`: las reglas que no se negocian

Se ejecuta una vez por proyecto. El agente lee las reglas del proyecto y el código, y me propone unos seis principios **cortos y verificables**. Los de Studio Shaddai:

- **Stack mínimo**: Flutter, Firebase, Riverpod y go_router. Ninguna dependencia nueva sin mi aprobación.
- **La spec manda**: todo cambio va primero a la spec, luego al plan y al final al código.
- **Capas separadas**: solo `lib/data/` toca Firebase, y las reglas de negocio (horas libres, validaciones) son funciones puras que reciben «ahora» como parámetro.
- **Tests como puerta**: tests primero, y nunca Firebase real en un test.
- **Los datos de las clientas son sagrados**: la seguridad está en `firestore.rules`, nunca solo en la interfaz.
- **Idiomas**: interfaz en español y portugués, sin textos escritos a mano en los widgets.

No escribe el archivo hasta que lo apruebo. Si una spec, un plan o una tarea contradicen la constitución, gana la constitución.

### `/sdd-spec`: la entrevista

Le paso el número y una idea inicial: `/sdd-spec 005-reservas la clienta elige día, hora y servicio`.

El agente **no escribe código en ningún momento**. Me hace preguntas **de una en una**, cinco como máximo, sobre casos límite, errores, navegación y qué queda fuera. Con mis respuestas genera la spec con una plantilla fija: contexto y objetivo, historias de usuario, requisitos en EARS, requisitos no funcionales, casos límite, fuera de alcance y criterios de finalización.

Solo el **qué** y el **porqué**: nada de stack, arquitectura ni nombres de archivos. Lo que no sabe resolver queda marcado como `[NECESITA ACLARACIÓN]`.

Las preguntas de una en una parecen un detalle, pero cambian mucho el resultado: si el agente lanza diez preguntas a la vez, contesto rápido y mal.

### `/sdd-clarify`: un QA antes de que exista el código

Revisa la spec como lo haría un QA exigente y lista cuatro cosas: ambigüedades (requisitos que no se pueden verificar), contradicciones (también con otras specs), casos límite sin cubrir y conflictos con la constitución.

La regla clave: **solo detecta, no resuelve** y no modifica ningún archivo. Las soluciones las decido yo. Si el agente corrige solo, se pierde la oportunidad de pensar si el problema estaba en el requisito o en mi idea.

### `/sdd-plan`: el cómo, con decisiones justificadas

Si la spec no está aprobada o tiene dudas abiertas, se para. Si lo está, genera un plan con:

- **qué parte de la spec ya existe** en el código (el plan parte de ahí, no lo rehace);
- archivos que se crean o cambian, respetando las capas;
- funciones puras y algoritmo en pseudocódigo;
- pantallas en Web y en Android/iOS, providers de Riverpod y rutas;
- colecciones de Firestore, compatibilidad con los documentos que ya existen y reglas de seguridad;
- decisiones técnicas **con la alternativa descartada**;
- qué test cubre cada requisito.

Cada parte del plan indica qué requisitos (RF) cubre. Así, cuando reviso el plan, compruebo que no falta ninguno.

### `/sdd-tasks`: trocear en pasos de 20-30 minutos

Convierte el plan en tareas pequeñas, en orden de dependencia, cada una con sus RF, sus tests y una línea **«Hecho cuando:»** que se pueda comprobar. Si salen más de diez, propone dividir la spec. Esta es la primera tarea de las reservas:

```markdown
- [ ] **T1. Hora del salón y ventana de reserva.** RF-1 a RF-3, RF-5
  - Tests: 23:30 en Curitiba es 02:30 UTC del día siguiente; la ventana
    va de hoy a hoy + 60 días; un día bloqueado o cerrado no se puede elegir.
  - Hecho cuando: salon_time.dart y booking_window.dart pasan los tests
    y no importan Flutter ni Firebase.
```

### `/sdd-implement`: una tarea, tests primero, y parar

Es el único comando que escribe código, y solo hace **una tarea**:

1. Escribe los tests y los ejecuta: **deben fallar** (rojo).
2. Escribe el código mínimo para que pasen (verde). Prohibido avanzar en rojo.
3. Si cambian los textos, regenera las traducciones.
4. `dart format`, `flutter analyze` sin avisos y `flutter test` en verde.
5. Marca la tarea en `tasks.md` y **para**.

También se para antes si un test no pasa tras un intento razonable, si hay que desviarse del plan o si falta una decisión. Firebase nunca se usa de verdad en los tests: los repositorios lo reciben por constructor y en los tests se inyectan fakes.

Parar después de cada tarea me obliga a leer cada diff como si fuera el pull request de un compañero. Es más lento que dejar al agente seguir, pero un error se queda en una tarea y no se arrastra a las cinco siguientes.

### `/sdd-validate`: la spec, requisito por requisito

Recorre la spec RF por RF e indica qué código lo cumple, qué test lo cubre y si pasa. Lo que los tests no pueden ver (la interfaz) lo convierte en un **recorrido manual** con pasos exactos y resultado esperado: en el móvil y en el navegador, en tema claro y oscuro, en español y portugués, y en pantalla estrecha y ancha si la spec lo afecta.

**No arregla nada**: solo da un veredicto. Si lo confirmo, la spec pasa a `implementada`.

### `/sdd-change`: los requisitos cambian, el orden no

Cuando quiero cambiar algo de una funcionalidad ya hecha, no le pido el cambio directamente al código. `/sdd-change` actualiza primero la spec (nuevo RF en EARS, casos límite, fuera de alcance), la devuelve a `borrador` junto con el plan y las tareas, y me enseña el diff. Después se repite el ciclo: plan, tareas, implementación.

Es más lento que decir «cámbiame esto», pero la spec nunca se queda atrás del código. Meses después, sigue siendo la documentación real de la app.

### `/sdd-status`: ¿dónde me quedé?

Lee la carpeta de la spec y `MEMORY.md`, y me dice en pocas líneas la fase actual, las tareas hechas (x de y) y **el siguiente comando exacto** que debo ejecutar. No modifica nada. Es el comando que más uso al volver a un proyecto después de unos días.

## Lo que añadí al flujo del curso

**Una visión global del producto.** `docs/ESPECIFICACION.md` reúne las decisiones, los roles, el modelo de datos y los **requisitos comunes**, los que valen para todas las specs (los dos idiomas, el tema claro y oscuro, las mismas funciones en Android, iOS y Web). Así cada spec contiene solo lo suyo y no repite ni contradice al resto.

**Reglas por tema.** La constitución dice qué no se negocia; las reglas dicen cómo se hace. En [Rueda Viva](/proyectos/rueda-viva/) y en los proyectos que vinieron después están separadas en `.claude/rules/`: arquitectura limpia, gestión de estado, inyección de dependencias, estándares de Dart, tests, diseño y commits. El agente las carga sin que se las pida en cada prompt.

**Revisores sin contexto.** En Rueda Viva tengo en una rama una variante de los comandos (`/sdd-gf-*`) basada en el modelo *Elephant/Goldfish* de Google: la clarificación y la validación las hacen subagentes que **solo ven los documentos**, no la conversación. La idea es que, si un revisor sin contexto entiende la spec, el agente que implementa también la entenderá. Aún no tengo datos suficientes para sacar conclusiones.

## Lo que me llevo

- **El agente no se adelanta porque no puede**: cada fase comprueba el estado de la anterior y los comandos solo los lanzo yo.
- **Mi trabajo se ha movido**: ahora dedico más tiempo a contestar preguntas, revisar planes y probar en el móvil que a corregir lo que el agente imaginó.
- **La documentación se mantiene sola**: specs, planes y tareas son la historia real del proyecto, con cada requisito enlazado a su test.
- **No es burocracia si es proporcional**: una spec de media página para una pantalla sencilla es suficiente. Para una web como este portafolio uso algo más ligero, historias de usuario con criterios de aceptación y tests primero, sin constitución ni EARS.

Si quieres probarlo, no empieces por los nueve comandos. Empieza por dos: `/sdd-spec` con preguntas de una en una y `/sdd-implement` con tests primero y la orden de parar. El resto llega cuando notas que te falta.
