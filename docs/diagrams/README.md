# Diagrams

Mermaid sources for system, agent, data, and entity diagrams referenced across the docs.

| File | Description | Referenced from |
|------|-------------|-----------------|
| `system-context.mmd` | High-level platform + external actors | 01-vision, 05-architecture |
| `service-topology.mmd` | All 12 microservices + storage + external APIs | 05-architecture |
| `agent-orchestration.mmd` | Sequence diagram: orchestrator + workers + tools for a plan request | 06-multiagent |
| `data-flow-itinerary.mmd` | End-to-end data flow for "create plan" | 05-architecture, 06-multiagent |
| `erd.mmd` | Core data-model ERD | 07-data-model |

## Rendering

These files are Mermaid syntax. To render:

- **GitHub**: renders `.mmd` and Mermaid code blocks natively
- **VS Code**: install "Markdown Preview Mermaid Support" extension
- **Web**: paste contents into [mermaid.live](https://mermaid.live)
- **Obsidian**: native support
- **CLI**: `mmdc -i system-context.mmd -o system-context.svg` (`@mermaid-js/mermaid-cli`)

## Editing conventions

- Comments start with `%%`
- Keep node names short and stable (refactors are common)
- Update referencing docs when nodes are renamed
