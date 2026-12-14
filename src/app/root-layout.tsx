import { NavLink, Outlet } from 'react-router'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/classes', label: 'Classes' },
  { to: '/teachers', label: 'Teachers' },
]

export function RootLayout() {
  return (
    <div className="flex min-h-svh">
      <aside className="w-56 shrink-0 border-r p-4">
        <p className="mb-6 font-semibold">School Admin</p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-2 text-sm',
                  isActive ? 'bg-muted font-medium' : 'hover:bg-muted/60',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}
