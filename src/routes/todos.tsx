import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	addTodo as addTodoMutation,
	clearCompletedTodos as clearCompletedMutation,
	deleteTodo as deleteTodoMutation,
	getTodos,
} from "@/data/data-todo";
import TodoFilters from "../components/todos/TodoFilters";
import TodoInput from "../components/todos/TodoInput";
import TodoItem from "../components/todos/TodoItem";

export const Route = createFileRoute("/todos")({
	component: TodosPage,
	validateSearch: (search: Record<string, unknown>) => {
		return {
			filter: (search.filter as string) || "all",
		};
	},
	// Server-side data fetching for SSR
	loader: async () => {
		console.log("[Loader] Fetching todos on server...");
		const todos = await getTodos();
		console.log(`[Loader] Received ${todos.length} todos`, todos);
		return { todos };
	},
});

export type Priority = "low" | "medium" | "high" | "urgent";
export type Category = "personal" | "work" | "shopping" | "health" | "other";

export type Todo = {
	id: string;
	text: string;
	description?: string;
	completed: boolean;
	priority: Priority;
	category: Category;
	dueDate?: Date;
	createdAt: number;
};

type ConvexTodo = {
	_id: string;
	_creationTime: number;
	text: string;
	description?: string;
	completed: boolean;
	priority: Priority;
	category: Category;
	dueDate?: number;
};

type FilterType = "all" | "active" | "completed";
type SortType = "createdAt" | "dueDate" | "priority" | "alphabetical";

function TodosPage() {
	const { filter } = Route.useSearch();
	const navigate = Route.useNavigate();
	const router = useRouter();

	// Get server-rendered data from loader
	const loaderData = Route.useLoaderData();
	const rawTodos = loaderData.todos;

	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState<SortType>("createdAt");
	const [deletedTodo, setDeletedTodo] = useState<{
		todo: ConvexTodo;
		index: number;
	} | null>(null);

	// Convert Convex todos to local format
	const todos: Todo[] = rawTodos.map((todo) => ({
		id: todo._id,
		text: todo.text,
		description: todo.description,
		completed: todo.completed,
		priority: todo.priority,
		category: todo.category,
		dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
		createdAt: todo._creationTime,
	}));

	// Revalidate helper to refresh data after mutations
	const revalidate = () => {
		router.invalidate();
	};

	const addTodo = async (
		text: string,
		description: string,
		priority: Priority,
		category: Category,
		dueDate?: Date,
	) => {
		await addTodoMutation({
			data: {
				text,
				description: description || undefined,
				priority,
				category,
				dueDate: dueDate ? dueDate.getTime() : undefined,
			},
		});
		revalidate();
	};

	const deleteTodo = async (id: string) => {
		const index = todos.findIndex((todo) => todo.id === id);
		const todo = rawTodos[index];
		if (todo) {
			await deleteTodoMutation({ data: { id } });
			setDeletedTodo({ todo, index });
			revalidate();
			// Auto-clear undo after 5 seconds
			setTimeout(() => setDeletedTodo(null), 5000);
		}
	};

	const undoDelete = async () => {
		if (deletedTodo) {
			// Re-add the todo
			await addTodoMutation({
				data: {
					text: deletedTodo.todo.text,
					description: deletedTodo.todo.description,
					priority: deletedTodo.todo.priority,
					category: deletedTodo.todo.category,
					dueDate: deletedTodo.todo.dueDate,
				},
			});
			setDeletedTodo(null);
			revalidate();
		}
	};

	const clearCompleted = async () => {
		await clearCompletedMutation();
		revalidate();
	};

	const setFilter = (newFilter: FilterType) => {
		navigate({ search: { filter: newFilter } });
	};

	// Filter, search, and sort todos
	const filteredAndSortedTodos = todos
		.filter((todo) => {
			// Filter by completion status
			if (filter === "active" && todo.completed) return false;
			if (filter === "completed" && !todo.completed) return false;

			// Filter by search query
			if (searchQuery) {
				const query = searchQuery.toLowerCase();
				return (
					todo.text.toLowerCase().includes(query) ||
					todo.description?.toLowerCase().includes(query) ||
					todo.category.toLowerCase().includes(query)
				);
			}

			return true;
		})
		.sort((a, b) => {
			switch (sortBy) {
				case "dueDate":
					if (!a.dueDate && !b.dueDate) return 0;
					if (!a.dueDate) return 1;
					if (!b.dueDate) return -1;
					return a.dueDate.getTime() - b.dueDate.getTime();
				case "priority": {
					const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
					return priorityOrder[a.priority] - priorityOrder[b.priority];
				}
				case "alphabetical":
					return a.text.localeCompare(b.text);
				case "createdAt":
				default:
					return b.createdAt - a.createdAt;
			}
		});

	const activeCount = todos.filter((todo) => !todo.completed).length;
	const completedCount = todos.filter((todo) => todo.completed).length;
	const completionPercentage =
		todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

	return (
		<>
			{/* Header */}
			<header className="mb-8">
				<h1 className="text-4xl font-bold text-foreground">Todos</h1>
				<p className="mt-2 text-muted-foreground">
					Manage your tasks efficiently
				</p>
			</header>

			{/* Progress Stats */}
			{todos.length > 0 && (
				<Card className="mb-6">
					<CardContent className="pt-6">
						<div className="mb-4 flex items-center justify-between">
							<div className="space-y-1">
								<p className="text-sm font-medium text-foreground">
									Overall Progress
								</p>
								<p className="text-2xl font-bold text-foreground">
									{completionPercentage}%
								</p>
							</div>
							<div className="text-right text-sm text-muted-foreground">
								<p>
									{completedCount} of {todos.length} completed
								</p>
								<p>{activeCount} remaining</p>
							</div>
						</div>
						<Progress value={completionPercentage} className="h-2" />
					</CardContent>
				</Card>
			)}

			{/* Main Content */}
			<div className="mx-auto max-w-3xl">
				{/* Add Todo Input */}
				<TodoInput />

				{/* Search and Sort */}
				{todos.length > 0 && (
					<div className="mb-6 flex flex-col gap-3 sm:flex-row">
						<div className="flex-1">
							<Input
								type="search"
								placeholder="Search todos..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="h-10"
								aria-label="Search todos"
							/>
						</div>
						<Select
							value={sortBy}
							onValueChange={(value: SortType) => setSortBy(value)}
						>
							<SelectTrigger
								className="h-10 w-full sm:w-[180px]"
								aria-label="Sort todos"
							>
								<SelectValue placeholder="Sort by..." />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="createdAt">Most Recent</SelectItem>
								<SelectItem value="dueDate">Due Date</SelectItem>
								<SelectItem value="priority">Priority</SelectItem>
								<SelectItem value="alphabetical">Alphabetical</SelectItem>
							</SelectContent>
						</Select>
					</div>
				)}

				{/* Filters */}
				{todos.length > 0 && (
					<TodoFilters
						filter={filter as FilterType}
						onFilterChange={setFilter}
						activeCount={activeCount}
						completedCount={completedCount}
						onClearCompleted={clearCompleted}
					/>
				)}

				{/* Undo Delete Toast */}
				{deletedTodo && (
					<Card className="mb-4" role="status" aria-live="polite">
						<CardContent className="flex items-center justify-between py-3">
							<span className="text-sm text-card-foreground">
								Todo deleted: "{deletedTodo.todo.text}"
							</span>
							<Button size="sm" onClick={undoDelete} className="ml-4">
								Undo
							</Button>
						</CardContent>
					</Card>
				)}

				{/* Todo List */}
				{filteredAndSortedTodos.length > 0 ? (
					<ul className="space-y-2" role="list">
						{filteredAndSortedTodos.map((todo) => (
							<TodoItem key={todo.id} todo={todo} onDelete={deleteTodo} />
						))}
					</ul>
				) : (
					<Card>
						<CardContent className="py-12 text-center">
							<p className="text-lg text-muted-foreground">
								{todos.length === 0
									? "No todos yet. Add one above to get started!"
									: filter === "active"
										? "No active todos. Great job!"
										: "No completed todos yet."}
							</p>
						</CardContent>
					</Card>
				)}

				{/* Footer Stats */}
				{todos.length > 0 && (
					<div className="mt-6 text-center text-sm text-muted-foreground">
						<span className="font-variant-numeric tabular-nums">
							{activeCount} {activeCount === 1 ? "item" : "items"} left
						</span>
						{completedCount > 0 && (
							<>
								<span className="mx-2">•</span>
								<span className="font-variant-numeric tabular-nums">
									{completedCount} completed
								</span>
							</>
						)}
					</div>
				)}
			</div>
		</>
	);
}
