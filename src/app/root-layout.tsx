import { GraduationCapIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/classes', label: 'Classes' },
  { to: '/teachers', label: 'Teachers' },
]

const CONTAINER = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8'
const FOCUS_OUTLINE =
  'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** App shell from the Figma frames: top header with logo + tabs, grey content area. */
export function RootLayout() {
  const { pathname } = useLocation()

  return (
    <div className="bg-muted flex min-h-svh flex-col">
      <header className="bg-background border-b">
        <div className={cn(CONTAINER, 'flex h-14 items-center gap-6 sm:gap-10')}>
          <Link
            to="/"
            className={cn(
              'text-primary flex shrink-0 items-center gap-2 font-semibold',
              FOCUS_OUTLINE,
            )}
          >
            <GraduationCapIcon aria-hidden="true" className="size-6" />
            School Portal
          </Link>
          <nav aria-label="Main" className="flex h-full gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                // Active tab stays underlined on sub-pages (/teachers/new), but only the exact
                // page is "page"; a section ancestor is announced as aria-current="true".
                aria-current={pathname === item.to ? 'page' : 'true'}
                className={({ isActive }) =>
                  cn(
                    '-mb-px inline-flex items-center rounded-none border-b-2 text-sm font-medium transition-colors',
                    'focus-visible:outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2',
                    isActive
                      ? 'border-primary text-primary'
                      : 'text-muted-foreground hover:text-foreground border-transparent',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className={cn(CONTAINER, 'flex-1 py-6 sm:py-8')}>
        <Outlet />
      </main>
    </div>
  )
}
