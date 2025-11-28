import { createServerFn } from "@tanstack/start/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

// Get Convex URL from environment
function getConvexUrl() {
	const url = process.env.VITE_CONVEX_URL || import.meta.env.VITE_CONVEX_URL;
	if (!url) {
		throw new Error("VITE_CONVEX_URL environment variable is not set");
	}
	return url;
}

// Create a Convex client instance
function getConvexClient() {
	return new ConvexHttpClient(getConvexUrl());
}

// ==================== QUERIES ====================

/**
 * Get all todos (SSR)
 */
export const getTodos = createServerFn({ method: "GET" }).handler(async () => {
	const convex = getConvexClient();
	const todos = await convex.query(api.todos.list, {});
	console.log(`[SSR] Fetched ${todos.length} todos`);
	return todos;
});

/**
 * Get todo statistics (SSR)
 */
export const getTodosStats = createServerFn({ method: "GET" }).handler(
	async () => {
		const convex = getConvexClient();
		const stats = await convex.query(api.todos.getStats, {});
		console.log("[SSR] Fetched todo stats", stats);
		return stats;
	},
);

// ==================== MUTATIONS ====================

/**
 * Add a new todo
 */
export const addTodo = createServerFn({ method: "POST" })
	.validator((data: {
		text: string;
		description?: string;
		priority: "low" | "medium" | "high" | "urgent";
		category: "personal" | "work" | "shopping" | "health" | "other";
		dueDate?: number;
	}) => data)
	.handler(async ({ data }) => {
		const convex = getConvexClient();
		const id = await convex.mutation(api.todos.add, {
			text: data.text,
			description: data.description,
			priority: data.priority,
			category: data.category,
			dueDate: data.dueDate,
		});
		console.log("[Server] Added todo:", id);
		return { success: true, id };
	});

/**
 * Toggle todo completion
 */
export const toggleTodo = createServerFn({ method: "POST" })
	.validator((data: { id: string }) => data)
	.handler(async ({ data }) => {
		const convex = getConvexClient();
		await convex.mutation(api.todos.toggle, { id: data.id as any });
		console.log("[Server] Toggled todo:", data.id);
		return { success: true };
	});

/**
 * Update todo
 */
export const updateTodo = createServerFn({ method: "POST" })
	.validator((data: {
		id: string;
		text?: string;
		description?: string;
		priority?: "low" | "medium" | "high" | "urgent";
		category?: "personal" | "work" | "shopping" | "health" | "other";
		dueDate?: number;
		completed?: boolean;
	}) => data)
	.handler(async ({ data }) => {
		const convex = getConvexClient();
		const { id, ...updates } = data;
		await convex.mutation(api.todos.update, {
			id: id as any,
			...updates,
		});
		console.log("[Server] Updated todo:", id);
		return { success: true };
	});

/**
 * Delete todo
 */
export const deleteTodo = createServerFn({ method: "POST" })
	.validator((data: { id: string }) => data)
	.handler(async ({ data }) => {
		const convex = getConvexClient();
		await convex.mutation(api.todos.remove, { id: data.id as any });
		console.log("[Server] Deleted todo:", data.id);
		return { success: true };
	});

/**
 * Clear completed todos
 */
export const clearCompletedTodos = createServerFn({
	method: "POST",
}).handler(async () => {
	const convex = getConvexClient();
	const result = await convex.mutation(api.todos.clearCompleted, {});
	console.log("[Server] Cleared completed todos:", result);
	return result;
});
