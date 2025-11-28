import { SignInButton, UserButton } from "@clerk/clerk-react";
import { Link } from "@tanstack/react-router";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";

export default function Header() {
	return (
		<header className="border-b border-border bg-background shadow-sm">
			<div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
				{/* Logo */}
				<h1 className="text-xl font-bold">
					<Link
						to="/"
						className="flex items-center gap-2 text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						<img
							src="/tanstack-circle-logo.png"
							alt="TanStack"
							className="h-8 w-8 sm:h-10 sm:w-10"
						/>
						<span className="text-lg font-bold sm:text-xl">TanStack Start</span>
					</Link>
				</h1>

				{/* Navigation */}
				<nav className="flex items-center gap-2 sm:gap-4">
					<Link
						to="/todos"
						className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						Todos
					</Link>

					{/* Auth Section */}
					<div className="flex items-center gap-2">
						<Unauthenticated>
							<SignInButton />
						</Unauthenticated>
						<Authenticated>
							<UserButton />
						</Authenticated>
						<AuthLoading>
							<span className="text-sm text-muted-foreground">Loading…</span>
						</AuthLoading>
					</div>
				</nav>
			</div>
		</header>
	);
}
