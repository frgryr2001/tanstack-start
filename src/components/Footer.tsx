import { Link } from "@tanstack/react-router";

export default function Footer() {
	const currentYear = new Date().getFullYear();

	return (
		<footer className="mt-auto border-t border-border bg-background">
			<div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					{/* Links */}
					<nav className="flex flex-wrap items-center justify-center gap-4 text-sm">
						<Link
							to="/"
							className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
						>
							Home
						</Link>
						<Link
							to="/todos"
							className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
						>
							Todos
						</Link>
					</nav>

					{/* Copyright */}
					<p className="text-center text-sm text-muted-foreground">
						© {currentYear} TanStack Start. Built with{" "}
						<a
							href="https://tanstack.com/router"
							target="_blank"
							rel="noopener noreferrer"
							className="underline transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
						>
							TanStack&nbsp;Router
						</a>
						.
					</p>
				</div>
			</div>
		</footer>
	);
}
