# Requirements (GSG Full Stack Take-Home) — Frontend view

Source: `GSG Take Home Assignment.pdf`. Full API contract and assumptions: `gsg-backend/docs/REQUIREMENTS.md`.

## User stories / screens

1. Register a teacher (form: name, subject, email, contact number) → `POST /api/teachers`
2. List teachers → `GET /api/teachers`
3. Add a class with a form teacher (form: level, name, form teacher). **A teacher can only be form teacher of one class.** → `POST /api/classes`
4. List classes (level, name, form teacher name) → `GET /api/classes`

Rule: same **user flows and input controls** as Figma; pixel-perfect not required. Errors from the API arrive as `{ "error": "..." }` and should be shown to the user.

## Figma

File key `ZVe0i7n0tpldUTCrw2oRPo` — https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)

Screen node links found in the PDF (mapping to stories to be confirmed when opening the file):

| Node   | Link                                                                                                                       | Screen (TBC) |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 4-180  | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=4-180&t=oh1NKyapj6bnOwXa-0  |              |
| 6-997  | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=6-997&t=ylsR7mcS5C7eS6o0-0  |              |
| 6-1114 | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=6-1114&t=XonEexSRYezff2oG-0 |              |
| 6-1512 | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=6-1512&t=kf9RwcWoUKBM4uw9-4 |              |

Open questions to settle from Figma: subject/level option lists, contact-number format hint, empty-state designs, whether create forms are pages or dialogs.
