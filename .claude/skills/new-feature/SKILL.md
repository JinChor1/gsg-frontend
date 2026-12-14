---
name: new-feature
description: Scaffold a new frontend feature module (API fetchers, TanStack Query hooks, Zod schema, components, tests) following project conventions. Use when adding a new resource/screen such as teachers or classes.
---

# New feature

Create `src/features/<feature>/` with:

1. `schema.ts` — Zod schemas for the resource and its create form. Export inferred types.
   ```ts
   export const teacherSchema = z.object({
     name: z.string(),
     subject: z.string(),
     email: z.email(),
     contactNumber: z.string(),
   })
   export type Teacher = z.infer<typeof teacherSchema>
   export const createTeacherSchema = teacherSchema // add trimming/length/format rules that mirror the backend
   ```
2. `api.ts` — fetchers using `apiRequest` from `@/lib/api-client`. List endpoints return `{ data: T[] }` (see `docs/REQUIREMENTS.md`).
3. `queries.ts` — key factory + hooks:
   ```ts
   export const teacherKeys = {
     all: ['teachers'] as const,
     list: () => [...teacherKeys.all, 'list'] as const,
   }
   export const useTeachers = () =>
     useQuery({ queryKey: teacherKeys.list(), queryFn: fetchTeachers, select: (r) => r.data })
   export const useCreateTeacher = () => {
     const qc = useQueryClient()
     return useMutation({
       mutationFn: createTeacher,
       onSuccess: () => qc.invalidateQueries({ queryKey: teacherKeys.all }),
     })
   }
   ```
4. `components/` — list (Table + Skeleton + empty state) and form (RHF + `zodResolver`, shadcn `Field`). Toast on success/error with `sonner`.
5. Page in `src/pages/<feature>-page.tsx` exporting `Component`; register a lazy route in `src/app/router.tsx` and a nav item in `src/app/root-layout.tsx` if new.
6. Tests: `schema.test.ts`, component tests with `renderWithProviders` + mocked fetch.
7. Run `npm run typecheck && npm run lint && npm test && npm run build`.
8. Note any non-obvious choice in `docs/DECISIONS.md`.
