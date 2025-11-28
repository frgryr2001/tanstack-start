import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  products: defineTable({
    title: v.string(),
    imageId: v.string(),
    price: v.number(),
  }),
  todos: defineTable({
    text: v.string(),
    description: v.optional(v.string()),
    completed: v.boolean(),
    priority: v.union(
      v.literal('low'),
      v.literal('medium'),
      v.literal('high'),
      v.literal('urgent')
    ),
    category: v.union(
      v.literal('personal'),
      v.literal('work'),
      v.literal('shopping'),
      v.literal('health'),
      v.literal('other')
    ),
    dueDate: v.optional(v.number()), // Timestamp in milliseconds
  })
    .index('by_completed', ['completed'])
    .index('by_priority', ['priority'])
    .index('by_category', ['category'])
    .index('by_due_date', ['dueDate']),
})
