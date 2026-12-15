import { createRootRoute, Link, Outlet } from "@tanstack/react-router"

export const Route = createRootRoute({
  component: () => (
    <div className="mx-auto flex min-h-svh max-w-xl flex-col">
      <Outlet />
    </div>
  ),
  notFoundComponent: () => (
    <main className="flex flex-col gap-2 p-6">
      <h1 className="text-2xl">Page introuvable</h1>
      <Link to="/" className="font-semibold text-accent-foreground underline">
        Retour aux jeux
      </Link>
    </main>
  ),
})
