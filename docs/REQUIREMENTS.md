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

Screen node links found in the PDF, mapped after opening the file:

| Node   | Link                                                                                                                       | Screen                                   |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 4-180  | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=4-180&t=oh1NKyapj6bnOwXa-0  | Classes – Filled State                   |
| 6-997  | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=6-997&t=ylsR7mcS5C7eS6o0-0  | Add Class (page) + "Fields" option lists |
| 6-1114 | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=6-1114&t=XonEexSRYezff2oG-0 | Teachers – Filled State                  |
| 6-1512 | https://www.figma.com/design/ZVe0i7n0tpldUTCrw2oRPo/GSG-%E2%80%93-SWE-Task-(Take-Home)?node-id=6-1512&t=kf9RwcWoUKBM4uw9-4 | Add Teacher (page)                       |

Other frames in the file (no PDF link): Classes – Empty State, Teachers – Empty State, Add Teacher – Error State, and a "Documentation" note. Read on 2026-12-15 (view-only, no Figma login).

### What the design settles

- **Shell:** top header with a graduation-cap "School Portal" logo and two tabs, **Classes** and **Teachers** (active tab underlined). No sidebar.
- **Teachers list:** title "Teachers", primary "+ Add Teacher" button top-right, a card with a table: `#`, Name, Subject, Email, Work Contact. Contact numbers are shown as `6736 3939` (4 + 4 digits).
- **Teachers empty state:** the card shows "There are no existing teachers yet." with a centred "+ Add Teacher" button (no header button).
- **Add Teacher:** a separate page (not a dialog), title "Add Teacher", card with fields **Name** (text, placeholder "Name"), **Subject** (select, placeholder "Select a subject"), **Email Address** (placeholder "Email address"), **Work Contact Number** (placeholder "Work contact number"); below the card, right-aligned "← Back" (outline) and "Add Teacher" (primary).
- **Add Teacher error state:** invalid fields get a red border and a red message under the field (e.g. "This email address is invalid.", "This work contact number is invalid.").
- **Subjects (fixed list, from the Documentation note):** English Language, Mother Tongue Language, Mathematics, Science, Art, Music, Physical Education, Social Studies, Character and Citizenship Education. Owner decision 2026-12-15: the UI uses this list as a dropdown and the backend will enforce it too.
- **Class levels:** Primary 1 – Primary 6 (matches the backend).
- **Add Class:** a separate page with Class Level (select), Class Name (text), Form Teacher (select, placeholder "Assign a form teacher"; when there are no teachers it shows "No existing teachers." and an "Add a teacher" link).
