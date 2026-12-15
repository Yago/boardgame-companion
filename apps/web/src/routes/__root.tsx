import { createRootRoute, Link, Outlet } from "@tanstack/react-router"

import { useSystemTheme } from "@/lib/theme"

export const Route = createRootRoute({
  component: Root,
  notFoundComponent: () => (
    <main className="flex flex-col gap-2 p-6">
      <h1 className="text-2xl">Page introuvable</h1>
      <Link to="/" className="font-semibold text-accent-foreground underline">
        Retour aux jeux
      </Link>
    </main>
  ),
})

function Root() {
  useSystemTheme()

  return (
    <div className="mx-auto flex min-h-svh max-w-xl flex-col">
      <Outlet />
    </div>
  )
}
