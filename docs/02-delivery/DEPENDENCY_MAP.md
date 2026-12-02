# Delivery Dependency Map

## P1 lanes

```mermaid
flowchart TD
 S[Scaffold PR #3 merged]
 P17[Host ports #17]
 P18[DO spike #18]
 P6[Data model + role seed #6]
 P7[Magic-link auth #7]
 P8[Authenticate, permission, activity #8]
 P9[Workspaces/projects/limits API #9]
 P10[Roles/assignments/members #10]
 P11[Scoped tokens #11]
 P12[Invites #12]
 P13[Web foundation #13]
 P14[Web sign-in/workspaces/projects #14]
 P15[Web access/admin #15]
 S --> P17
 S --> P6
 S --> P13
 P17 --> P7
 P6 --> P7
 P6 --> P8
 P7 --> P8
 P8 --> P9
 P8 --> P10
 P8 --> P11
 P10 --> P11
 P7 --> P12
 P8 --> P12
 P10 --> P12
 P13 --> P14
 P7 --> P14
 P9 --> P14
 P13 --> P15
 P9 --> P15
 P10 --> P15
 P11 --> P15
 P12 --> P15
 P17 --> P18
```

## P1.5 chat (before Kanban)

```mermaid
flowchart TD
 G[P1 gate passed] --> C19[Chat data + registry #19] --> C20[Chat REST #20]
 C20 --> C21[WebSocket adapters #21]
 C20 --> C22[Decisions #22] --> C23[Summaries #23] --> C24[Cursors/digest #24]
 C21 --> C25[Chat web UI #25]
 C22 --> C25
 C23 --> C25
 C24 --> C25
```

An arrow means prerequisite/contract, not necessarily one sequential developer timeline. Parallel work requires shared file/contract/migration ownership agreement. The owner issue/assignment label is authoritative. Do not build on unmerged code you depend on.
