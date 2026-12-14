---
name: figma-to-ui
description: Build or update a screen from the GSG Figma design. Use when the user refers to a Figma screen, design, mockup or "make it look like the design".
---

# Figma → UI

Figma file: `https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)` — node links per screen are in `docs/REQUIREMENTS.md`.

1. Identify the screen and its node id from `docs/REQUIREMENTS.md`.
2. Get the design: Figma MCP tool if connected (design context + screenshot for the node), otherwise ask the user for a screenshot. Never guess layout.
3. List the user flow and input controls shown (these must match exactly; pixel-perfect is optional).
4. Delegate implementation to the `figma-implementer` agent or follow its rules: shadcn primitives, theme tokens in `src/index.css`, lazy route, tests.
5. Ask `ux-accessibility-reviewer` to review the result.
