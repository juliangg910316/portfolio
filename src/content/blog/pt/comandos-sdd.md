---
title: 'Spec-Driven Development (II): meus 9 comandos para trabalhar com agentes de IA'
description: 'O fluxo SDD que aprendi na BIG school, adaptado ao Claude Code: o que cada comando /sdd-* faz e como o usei nas 14 specs do Studio Shaddai.'
date: 2026-12-08
tags: [IA, Spec-Driven Development, Claude Code, Flutter]
translationKey: comandos-sdd
---

Na [primeira parte](/pt/blog/spec-driven-development/) contei **por que** escrevo uma especificação antes de pedir código a um agente de IA. Esta é sobre o **como**: os comandos que uso todos os dias, o que cada um faz e por que estão escritos assim.

O fluxo vem do curso **«Desarrollo con IA: El Nuevo Programador»** da [BIG school](https://thebigschool.com), ministrado por Brais Moure. No curso ele era montado com o OpenCode; eu o adaptei ao **Claude Code** e fui ajustando projeto a projeto. Os exemplos deste artigo são do [Studio Shaddai](/pt/proyectos/studio-shaddai/), um app de agendamentos para um salão de unhas em Android, iOS e Web, que já tem **14 specs**: do design system aos agendamentos, à agenda da administradora, às notificações e à publicação.

## A ideia em uma frase

Primeiro se define **o que** o sistema deve fazer; depois, **como**; e no fim se escreve o código. Cada fase deixa um arquivo que o agente lê na seguinte, e **nenhuma fase começa sem a minha aprovação**.

Do curso, fiquei com duas ideias:

- **Spec-anchored**: a spec não é jogada fora quando o código fica pronto. Ela continua viva e manda. Se o código e a spec não batem, quem está errado é o código.
- **EARS** para os requisitos: modelos fixos que tornam cada requisito quase tão verificável quanto um teste.

Dois requisitos reais da spec de agendamentos do Studio Shaddai (traduzidos):

```text
RF-2: SE nenhum dia da janela de agendamento puder ser escolhido, ENTÃO O SISTEMA
      avisa com um texto e o link para o WhatsApp do salão, no lugar do calendário.
RF-6: QUANDO outra pessoa agenda ou cancela um horário da data escolhida,
      O SISTEMA atualiza os horários livres sem recarregar.
```

O `SE… ENTÃO` obriga a pensar nos erros antes de escrever uma linha de código. Uma frase, um comportamento.

## As peças do projeto

Antes dos comandos, isto é o que existe no repositório:

```text
studio-shaddai/
  CLAUDE.md                  ← regras do projeto e arquitetura
  MEMORY.md                  ← estado atual: o que está pronto e o que falta
  docs/
    constitution.md          ← princípios inegociáveis
    ESPECIFICACION.md        ← visão do produto e requisitos comuns
  specs/
    005-reservas/
      spec.md  plan.md  tasks.md
  .claude/skills/
    sdd/SKILL.md             ← o fluxo, os modelos e as regras
    sdd-spec/SKILL.md        ← um comando por fase (sdd-plan, sdd-tasks…)
```

A diferença entre a **skill** e os **comandos** é importante:

- A **skill** `sdd` contém o conhecimento: as fases, o modelo da spec, o formato das tarefas, as regras dos estados. O agente a carrega sozinho sempre que mexe em algo dentro de `specs/`.
- Os **comandos** são os botões. Cada um dispara uma fase concreta e **só eu os executo**: eles têm `disable-model-invocation: true`, então o agente nunca decide por conta própria passar para a fase seguinte.

Cada `spec.md`, `plan.md` e `tasks.md` começa com uma linha `Estado: borrador | aprobada | implementada` (rascunho, aprovada, implementada). Só passa a `aprobada` quando eu digo na conversa, e cada fase verifica se a anterior está aprovada. É uma regra simples, mas evita o erro mais caro com um agente: que ele se adiante.

## Os comandos, um por um

| Comando | Fase | O que produz |
| --- | --- | --- |
| `/sdd-constitution` | Constituição | `docs/constitution.md` |
| `/sdd-spec 005-reservas ideia…` | Especificação | `spec.md` |
| `/sdd-clarify 005-reservas` | Esclarecimento | Lista de problemas (não mexe em nada) |
| `/sdd-plan 005-reservas` | Plano técnico | `plan.md` |
| `/sdd-tasks 005-reservas` | Tarefas | `tasks.md` |
| `/sdd-implement 005-reservas T3` | Implementação | Código e testes de uma tarefa |
| `/sdd-validate 005-reservas` | Validação | Veredito RF por RF |
| `/sdd-change 005-reservas requisito…` | Manutenção | Spec atualizada |
| `/sdd-status 005-reservas` | Orientação | Fase atual e próximo passo |

### `/sdd-constitution`: as regras que não se negociam

É executado uma vez por projeto. O agente lê as regras do projeto e o código, e me propõe uns seis princípios **curtos e verificáveis**. Os do Studio Shaddai:

- **Stack mínima**: Flutter, Firebase, Riverpod e go_router. Nenhuma dependência nova sem a minha aprovação.
- **A spec manda**: toda mudança vai primeiro para a spec, depois para o plano e por último para o código.
- **Camadas separadas**: só `lib/data/` acessa o Firebase, e as regras de negócio (horários livres, validações) são funções puras que recebem «agora» como parâmetro.
- **Testes como porta**: testes primeiro, e nunca Firebase real em um teste.
- **Os dados das clientes são sagrados**: a segurança está no `firestore.rules`, nunca só na interface.
- **Idiomas**: interface em espanhol e português, sem textos escritos à mão nos widgets.

Ele não escreve o arquivo até eu aprovar. Se uma spec, um plano ou uma tarefa contradizem a constituição, vale a constituição.

### `/sdd-spec`: a entrevista

Passo o número e uma ideia inicial: `/sdd-spec 005-reservas a cliente escolhe dia, horário e serviço`.

O agente **não escreve código em momento nenhum**. Ele me faz perguntas **uma de cada vez**, no máximo cinco, sobre casos-limite, erros, navegação e o que fica de fora. Com as minhas respostas, gera a spec com um modelo fixo: contexto e objetivo, histórias de usuário, requisitos em EARS, requisitos não funcionais, casos-limite, fora de escopo e critérios de conclusão.

Só o **quê** e o **porquê**: nada de stack, arquitetura ou nomes de arquivos. O que ele não consegue resolver fica marcado como `[NECESITA ACLARACIÓN]` (precisa de esclarecimento).

As perguntas uma de cada vez parecem um detalhe, mas mudam muito o resultado: se o agente dispara dez perguntas de uma vez, eu respondo rápido e mal.

### `/sdd-clarify`: um QA antes de o código existir

Revisa a spec como faria um QA exigente e lista quatro coisas: ambiguidades (requisitos que não podem ser verificados), contradições (inclusive com outras specs), casos-limite não cobertos e conflitos com a constituição.

A regra-chave: **só detecta, não resolve**, e não altera nenhum arquivo. As soluções quem decide sou eu. Se o agente corrige sozinho, perde-se a chance de pensar se o problema estava no requisito ou na minha ideia.

### `/sdd-plan`: o como, com decisões justificadas

Se a spec não está aprovada ou tem dúvidas em aberto, ele para. Se está, gera um plano com:

- **qual parte da spec já existe** no código (o plano parte daí, não refaz);
- arquivos que são criados ou alterados, respeitando as camadas;
- funções puras e algoritmo em pseudocódigo;
- telas na Web e no Android/iOS, providers do Riverpod e rotas;
- coleções do Firestore, compatibilidade com os documentos que já existem e regras de segurança;
- decisões técnicas **com a alternativa descartada**;
- qual teste cobre cada requisito.

Cada parte do plano indica quais requisitos (RF) cobre. Assim, quando reviso o plano, confiro que nenhum ficou de fora.

### `/sdd-tasks`: dividir em passos de 20-30 minutos

Transforma o plano em tarefas pequenas, em ordem de dependência, cada uma com os seus RF, os seus testes e uma linha **«Feito quando:»** que possa ser conferida. Se passarem de dez, ele propõe dividir a spec. Esta é a primeira tarefa dos agendamentos:

```markdown
- [ ] **T1. Horário do salão e janela de agendamento.** RF-1 a RF-3, RF-5
  - Testes: 23:30 em Curitiba é 02:30 UTC do dia seguinte; a janela
    vai de hoje a hoje + 60 dias; um dia bloqueado ou fechado não pode ser escolhido.
  - Feito quando: salon_time.dart e booking_window.dart passam nos testes
    e não importam Flutter nem Firebase.
```

### `/sdd-implement`: uma tarefa, testes primeiro, e parar

É o único comando que escreve código, e faz só **uma tarefa**:

1. Escreve os testes e os executa: **eles devem falhar** (vermelho).
2. Escreve o código mínimo para que passem (verde). Proibido avançar no vermelho.
3. Se os textos mudam, regenera as traduções.
4. `dart format`, `flutter analyze` sem avisos e `flutter test` no verde.
5. Marca a tarefa no `tasks.md` e **para**.

Também para antes se um teste não passa depois de uma tentativa razoável, se é preciso fugir do plano ou se falta uma decisão. O Firebase nunca é usado de verdade nos testes: os repositórios o recebem pelo construtor e, nos testes, são injetados fakes.

Parar depois de cada tarefa me obriga a ler cada diff como se fosse o pull request de um colega. É mais lento do que deixar o agente seguir, mas um erro fica em uma tarefa e não se arrasta para as cinco seguintes.

### `/sdd-validate`: a spec, requisito por requisito

Percorre a spec RF por RF e indica qual código o cumpre, qual teste o cobre e se passa. O que os testes não conseguem ver (a interface) vira um **roteiro manual** com passos exatos e resultado esperado: no celular e no navegador, no tema claro e escuro, em espanhol e português, e em tela estreita e larga se a spec afetar isso.

**Não conserta nada**: só dá um veredito. Se eu confirmo, a spec passa a `implementada`.

### `/sdd-change`: os requisitos mudam, a ordem não

Quando quero mudar algo de uma funcionalidade já pronta, não peço a mudança direto no código. O `/sdd-change` atualiza primeiro a spec (novo RF em EARS, casos-limite, fora de escopo), devolve-a para rascunho junto com o plano e as tarefas, e me mostra o diff. Depois o ciclo se repete: plano, tarefas, implementação.

É mais lento do que dizer «muda isso para mim», mas a spec nunca fica para trás do código. Meses depois, ela continua sendo a documentação real do app.

### `/sdd-status`: onde eu parei?

Lê a pasta da spec e o `MEMORY.md`, e me diz em poucas linhas a fase atual, as tarefas feitas (x de y) e **o próximo comando exato** que devo executar. Não altera nada. É o comando que mais uso ao voltar para um projeto depois de alguns dias.

## O que acrescentei ao fluxo do curso

**Uma visão global do produto.** O `docs/ESPECIFICACION.md` reúne as decisões, os papéis, o modelo de dados e os **requisitos comuns**, os que valem para todas as specs (os dois idiomas, o tema claro e escuro, as mesmas funções no Android, iOS e Web). Assim cada spec contém só o que é dela e não repete nem contradiz as outras.

**Regras por tema.** A constituição diz o que não se negocia; as regras dizem como se faz. No [Rueda Viva](/pt/proyectos/rueda-viva/) e nos projetos que vieram depois, elas ficam separadas em `.claude/rules/`: arquitetura limpa, gerenciamento de estado, injeção de dependências, padrões de Dart, testes, design e commits. O agente as carrega sem que eu precise pedir em cada prompt.

**Revisores sem contexto.** No Rueda Viva tenho, em uma branch, uma variante dos comandos (`/sdd-gf-*`) baseada no modelo *Elephant/Goldfish* do Google: o esclarecimento e a validação são feitos por subagentes que **só veem os documentos**, não a conversa. A ideia é que, se um revisor sem contexto entende a spec, o agente que implementa também vai entender. Ainda não tenho dados suficientes para tirar conclusões.

## O que levo disso

- **O agente não se adianta porque não pode**: cada fase verifica o estado da anterior e só eu disparo os comandos.
- **Meu trabalho mudou de lugar**: hoje passo mais tempo respondendo perguntas, revisando planos e testando no celular do que corrigindo o que o agente imaginou.
- **A documentação se mantém sozinha**: specs, planos e tarefas são a história real do projeto, com cada requisito ligado ao seu teste.
- **Não é burocracia se for proporcional**: uma spec de meia página para uma tela simples é suficiente. Para um site como este portfólio, uso algo mais leve, histórias de usuário com critérios de aceite e testes primeiro, sem constituição nem EARS.

Se quiser experimentar, não comece pelos nove comandos. Comece por dois: `/sdd-spec` com perguntas uma de cada vez e `/sdd-implement` com testes primeiro e a ordem de parar. O resto chega quando você sentir falta.
