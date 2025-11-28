import { mutation, query } from './_generated/server'
import { api} from './_generated/api'
import { convexQuery } from '@convex-dev/react-query'

import { v } from 'convex/values'
import { Id } from './_generated/dataModel'


export const todoQueries = {
  list: () => convexQuery(api.todos.list, {}),
  detail: (id: Id<"todos">) => convexQuery(api.todos.getById, { id  }),
  stats: () => convexQuery(api.todos.getStats, {}),
}

// Type definitions for better type safety
const priorityValidator = v.union(
  v.literal('low'),
  v.literal('medium'),
  v.literal('high'),
  v.literal('urgent')
)

const categoryValidator = v.union(
  v.literal('personal'),
  v.literal('work'),
  v.literal('shopping'),
  v.literal('health'),
  v.literal('other')
)

// Queries

/**
 * List all todos with optional filtering
 */
export const list = query({
  args: {
    filter: v.optional(v.union(v.literal('all'), v.literal('active'), v.literal('completed'))),
    category: v.optional(categoryValidator),
    priority: v.optional(priorityValidator),
  },
  handler: async (ctx, args) => {
    let todos = await ctx.db
      .query('todos')
      .withIndex('by_creation_time')
      .order('desc')
      .collect()

    // Apply filters
    if (args.filter === 'active') {
      todos = todos.filter(todo => !todo.completed)
    } else if (args.filter === 'completed') {
      todos = todos.filter(todo => todo.completed)
    }

    if (args.category) {
      todos = todos.filter(todo => todo.category === args.category)
    }

    if (args.priority) {
      todos = todos.filter(todo => todo.priority === args.priority)
    }

    return todos
  },
})

/**
 * Get a single todo by ID
 */
export const getById = query({
  args: { id: v.id('todos') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id)
  },
})

/**
 * Get statistics about todos
 */
export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const todos = await ctx.db
      .query('todos')
      .collect()

    const total = todos.length
    const completed = todos.filter(t => t.completed).length
    const active = total - completed

    // Count by priority
    const byPriority = {
      low: todos.filter(t => t.priority === 'low').length,
      medium: todos.filter(t => t.priority === 'medium').length,
      high: todos.filter(t => t.priority === 'high').length,
      urgent: todos.filter(t => t.priority === 'urgent').length,
    }

    // Count by category
    const byCategory = {
      personal: todos.filter(t => t.category === 'personal').length,
      work: todos.filter(t => t.category === 'work').length,
      shopping: todos.filter(t => t.category === 'shopping').length,
      health: todos.filter(t => t.category === 'health').length,
      other: todos.filter(t => t.category === 'other').length,
    }

    // Overdue todos
    const now = Date.now()
    const overdue = todos.filter(t =>
      !t.completed &&
      t.dueDate &&
      t.dueDate < now
    ).length

    return {
      total,
      completed,
      active,
      completionPercentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      byPriority,
      byCategory,
      overdue,
    }
  },
})

// Mutations

/**
 * Add a new todo
 */
export const add = mutation({
  args: {
    text: v.string(),
    description: v.optional(v.string()),
    priority: priorityValidator,
    category: categoryValidator,
    dueDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('todos', {
      text: args.text,
      description: args.description,
      completed: false,
      priority: args.priority,
      category: args.category,
      dueDate: args.dueDate,
    })
  },
})

/**
 * Update an existing todo
 */
export const update = mutation({
  args: {
    id: v.id('todos'),
    text: v.optional(v.string()),
    description: v.optional(v.string()),
    completed: v.optional(v.boolean()),
    priority: v.optional(priorityValidator),
    category: v.optional(categoryValidator),
    dueDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args

    const todo = await ctx.db.get(id)
    if (!todo) {
      throw new Error('Todo not found')
    }

    // Remove undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    )

    return await ctx.db.patch(id, cleanUpdates)
  },
})

/**
 * Toggle todo completion status
 */
export const toggle = mutation({
  args: { id: v.id('todos') },
  handler: async (ctx, args) => {
    const todo = await ctx.db.get(args.id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    return await ctx.db.patch(args.id, {
      completed: !todo.completed,
    })
  },
})

/**
 * Delete a todo
 */
export const remove = mutation({
  args: { id: v.id('todos') },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.id)
  },
})

/**
 * Delete all completed todos
 */
export const clearCompleted = mutation({
  args: {},
  handler: async (ctx) => {
    const completedTodos = await ctx.db
      .query('todos')
      .withIndex('by_completed', q => q.eq('completed', true))
      .collect()

    await Promise.all(
      completedTodos.map(todo => ctx.db.delete(todo._id))
    )

    return { deleted: completedTodos.length }
  },
})

/**
 * Update priority for a todo
 */
export const updatePriority = mutation({
  args: {
    id: v.id('todos'),
    priority: priorityValidator,
  },
  handler: async (ctx, args) => {
    const todo = await ctx.db.get(args.id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    return await ctx.db.patch(args.id, {
      priority: args.priority,
    })
  },
})

/**
 * Update category for a todo
 */
export const updateCategory = mutation({
  args: {
    id: v.id('todos'),
    category: categoryValidator,
  },
  handler: async (ctx, args) => {
    const todo = await ctx.db.get(args.id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    return await ctx.db.patch(args.id, {
      category: args.category,
    })
  },
})

/**
 * Update due date for a todo
 */
export const updateDueDate = mutation({
  args: {
    id: v.id('todos'),
    dueDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const todo = await ctx.db.get(args.id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    return await ctx.db.patch(args.id, {
      dueDate: args.dueDate,
    })
  },
})
