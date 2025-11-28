import { Link, createFileRoute } from "@tanstack/react-router";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
	return (
		<div className="text-center">
			<header className="mb-8">
				<h1 className="mb-4 text-5xl font-bold text-foreground">
					Welcome to TanStack Start
				</h1>
				<p className="text-lg text-muted-foreground">
					A full-stack React framework built on TanStack Router
				</p>
			</header>

			<Unauthenticated>
				<Card>
					<CardContent className="pt-6">
						<p className="text-card-foreground">
							Please sign in to get started
						</p>
					</CardContent>
				</Card>
			</Unauthenticated>

			<Authenticated>
				<Card>
					<CardContent className="pt-6">
						<p className="mb-6 text-card-foreground">
							You're signed in! Check out the todos app to get started.
						</p>
						<Button asChild size="lg">
							<Link to="/todos">Go to Todos</Link>
						</Button>
					</CardContent>
				</Card>
			</Authenticated>

			<AuthLoading>
				<Card>
					<CardContent className="pt-6">
						<p className="text-muted-foreground">Loading…</p>
					</CardContent>
				</Card>
			</AuthLoading>
		</div>
	);
}

