import { type KeyboardEvent, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "@tanstack/react-router";
import { format, isPast, isToday } from "date-fns";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
	deleteTodo as deleteTodoMutation,
	toggleTodo as toggleTodoMutation,
	updateTodo as updateTodoMutation,
} from "@/data/data-todo";
import type { Category, Priority, Todo } from "../../routes/todos";

type TodoItemProps = {
	todo: Todo;
	onDelete?: (id: string) => void;
};

const priorityConfig = {
	low: { emoji: "🟢", label: "Low", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
	medium: { emoji: "🟡", label: "Medium", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" },
	high: { emoji: "🟠", label: "High", color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" },
	urgent: { emoji: "🔴", label: "Urgent", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
};

const categoryConfig = {
	personal: { emoji: "👤", label: "Personal" },
	work: { emoji: "💼", label: "Work" },
	shopping: { emoji: "🛒", label: "Shopping" },
	health: { emoji: "❤️", label: "Health" },
	other: { emoji: "📌", label: "Other" },
};

export default function TodoItem({ todo, onDelete }: TodoItemProps) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [isEditing, setIsEditing] = useState(false);
	const [editText, setEditText] = useState(todo.text);
	const [editDescription, setEditDescription] = useState(todo.description || "");
	const [editPriority, setEditPriority] = useState(todo.priority);
	const [editCategory, setEditCategory] = useState(todo.category);
	const [editDueDate, setEditDueDate] = useState<Date | undefined>(todo.dueDate);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (isEditing && inputRef.current) {
			inputRef.current.focus();
			inputRef.current.select();
		}
	}, [isEditing]);

	const handleEdit = () => {
		setIsEditing(true);
		setEditText(todo.text);
		setEditDescription(todo.description || "");
		setEditPriority(todo.priority);
		setEditCategory(todo.category);
		setEditDueDate(todo.dueDate);
	};

	const handleSave = () => {
		const trimmedText = editText.trim();
		if (!trimmedText) {
			handleDelete();
			return;
		}

		startTransition(async () => {
			try {
				const updates: any = {
					text: trimmedText,
					description: editDescription.trim() || undefined,
					priority: editPriority,
					category: editCategory,
					dueDate: editDueDate ? editDueDate.getTime() : undefined,
				};

				await updateTodoMutation({ data: { id: todo.id, ...updates } });
				setIsEditing(false);
				router.invalidate();
			} catch (err) {
				console.error("Error updating todo:", err);
			}
		});
	};

	const handleCancel = () => {
		setEditText(todo.text);
		setEditDescription(todo.description || "");
		setEditPriority(todo.priority);
		setEditCategory(todo.category);
		setEditDueDate(todo.dueDate);
		setIsEditing(false);
	};

	const handleDelete = () => {
		if (onDelete) {
			// Use parent's delete handler (for undo functionality)
			onDelete(todo.id);
		} else {
			// Use local delete with server function
			startTransition(async () => {
				try {
					await deleteTodoMutation({ data: { id: todo.id } });
					router.invalidate();
				} catch (err) {
					console.error("Error deleting todo:", err);
				}
			});
		}
	};

	const handleToggle = () => {
		startTransition(async () => {
			try {
				await toggleTodoMutation({ data: { id: todo.id } });
				router.invalidate();
			} catch (err) {
				console.error("Error toggling todo:", err);
			}
		});
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter") {
			handleSave();
		} else if (e.key === "Escape") {
			handleCancel();
		}
	};

	const isDueSoon = todo.dueDate && !todo.completed && isToday(todo.dueDate);
	const isOverdue = todo.dueDate && !todo.completed && isPast(todo.dueDate) && !isToday(todo.dueDate);

	return (
		<li className="group rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md">
			{!isEditing ? (
				<div className="p-4">
					<div className="flex items-start gap-3">
						{/* Checkbox */}
						<Checkbox
							checked={todo.completed}
							onCheckedChange={handleToggle}
					disabled={isPending}
							aria-label={`Mark "${todo.text}" as ${todo.completed ? "incomplete" : "complete"}`}
							className="mt-1"
						/>

						{/* Todo Content */}
						<div className="min-w-0 flex-1 space-y-2">
							{/* Title and Actions */}
							<div className="flex items-start justify-between gap-2">
								<Button
									variant="ghost"
									onClick={handleEdit}
									className={`h-auto flex-1 justify-start p-0 text-left text-base font-medium hover:text-primary sm:text-sm ${
										todo.completed
											? "text-muted-foreground line-through"
											: "text-card-foreground"
									}`}
								>
									{todo.text}
								</Button>

								{/* Action Buttons */}
								<div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
									<Button
										variant="ghost"
										size="icon"
										onClick={handleEdit}
										className="h-8 w-8"
										aria-label={`Edit "${todo.text}"`}
									>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 20 20"
											fill="currentColor"
											className="h-4 w-4"
											aria-hidden="true"
										>
											<path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
											<path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
										</svg>
									</Button>
									<Button
										variant="ghost"
										size="icon"
										onClick={handleDelete}
									disabled={isPending}
										className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
										aria-label={`Delete "${todo.text}"`}
									>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 20 20"
											fill="currentColor"
											className="h-4 w-4"
											aria-hidden="true"
										>
											<path
												fillRule="evenodd"
												d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
												clipRule="evenodd"
											/>
										</svg>
									</Button>
								</div>
							</div>

							{/* Description */}
							{todo.description && (
								<p className={`text-sm ${todo.completed ? "text-muted-foreground line-through" : "text-muted-foreground"}`}>
									{todo.description}
								</p>
							)}

							{/* Meta Information */}
							<div className="flex flex-wrap items-center gap-2">
								{/* Priority Badge */}
								<Badge variant="secondary" className={priorityConfig[todo.priority].color}>
									<span className="mr-1">{priorityConfig[todo.priority].emoji}</span>
									{priorityConfig[todo.priority].label}
								</Badge>

								{/* Category Badge */}
								<Badge variant="outline">
									<span className="mr-1">{categoryConfig[todo.category].emoji}</span>
									{categoryConfig[todo.category].label}
								</Badge>

								{/* Due Date */}
								{todo.dueDate && (
									<Badge
										variant="outline"
										className={
											isOverdue
												? "border-destructive text-destructive"
												: isDueSoon
													? "border-orange-500 text-orange-700 dark:text-orange-400"
													: ""
										}
									>
										<Clock className="mr-1 h-3 w-3" />
										{format(todo.dueDate, "MMM d, yyyy")}
										{isOverdue && " (Overdue)"}
										{isDueSoon && " (Today)"}
									</Badge>
								)}
							</div>
						</div>
					</div>
				</div>
			) : (
				<div className="space-y-4 p-4">
					{/* Title */}
					<div className="space-y-2">
						<Label htmlFor={`edit-${todo.id}`}>Title</Label>
						<Input
							ref={inputRef}
							id={`edit-${todo.id}`}
							type="text"
							value={editText}
							onChange={(e) => setEditText(e.target.value)}
							onKeyDown={handleKeyDown}
							aria-label="Edit todo text"
						/>
					</div>

					{/* Description */}
					<div className="space-y-2">
						<Label htmlFor={`edit-desc-${todo.id}`}>Description</Label>
						<Textarea
							id={`edit-desc-${todo.id}`}
							value={editDescription}
							onChange={(e) => setEditDescription(e.target.value)}
							placeholder="Add details..."
							rows={3}
						/>
					</div>

					{/* Priority and Category */}
					<div className="grid gap-4 sm:grid-cols-2">
						<div className="space-y-2">
							<Label>Priority</Label>
							<Select value={editPriority} onValueChange={(value: Priority) => setEditPriority(value)}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="low">🟢 Low</SelectItem>
									<SelectItem value="medium">🟡 Medium</SelectItem>
									<SelectItem value="high">🟠 High</SelectItem>
									<SelectItem value="urgent">🔴 Urgent</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-2">
							<Label>Category</Label>
							<Select value={editCategory} onValueChange={(value: Category) => setEditCategory(value)}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="personal">👤 Personal</SelectItem>
									<SelectItem value="work">💼 Work</SelectItem>
									<SelectItem value="shopping">🛒 Shopping</SelectItem>
									<SelectItem value="health">❤️ Health</SelectItem>
									<SelectItem value="other">📌 Other</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>

					{/* Due Date */}
					<div className="space-y-2">
						<Label>Due Date</Label>
						<Popover>
							<PopoverTrigger asChild>
								<Button variant="outline" className="w-full justify-start text-left font-normal" type="button">
									<CalendarIcon className="mr-2 h-4 w-4" />
									{editDueDate ? format(editDueDate, "PPP") : "Pick a date"}
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-auto p-0" align="start">
								<Calendar
									mode="single"
									selected={editDueDate}
									onSelect={setEditDueDate}
									initialFocus
								/>
							</PopoverContent>
						</Popover>
						{editDueDate && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => setEditDueDate(undefined)}
							>
								Clear date
							</Button>
						)}
					</div>

					{/* Actions */}
					<div className="flex gap-2">
						<Button onClick={handleSave} className="flex-1">
							Save
						</Button>
						<Button onClick={handleCancel} variant="outline" className="flex-1">
							Cancel
						</Button>
					</div>
				</div>
			)}
		</li>
	);
}
