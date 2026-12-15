import { createRootRoute, Link, Outlet } from "@tanstack/react-router"

export const Route = createRootRoute({
  component: () => (
    <div className="mx-auto flex min-h-svh max-w-xl flex-col gap-6 p-6">
      <Outlet />
    </div>
  ),
  notFoundComponent: () => (
    <main className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold">Page introuvable</h1>
      <Link to="/" className="underline">
        Retour aux jeux
      </Link>
    </main>
  ),
})
