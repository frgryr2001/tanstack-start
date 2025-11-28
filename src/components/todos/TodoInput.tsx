import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "@tanstack/react-router";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import { addTodo as addTodoMutation } from "@/data/data-todo";
import type { Category, Priority } from "../../routes/todos";

export default function TodoInput() {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [text, setText] = useState("");
	const [description, setDescription] = useState("");
	const [priority, setPriority] = useState<Priority>("medium");
	const [category, setCategory] = useState<Category>("personal");
	const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
	const [error, setError] = useState("");
	const [isExpanded, setIsExpanded] = useState(false);

	const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const trimmedText = text.trim();

		if (!trimmedText) {
			setError("Todo text cannot be empty");
			return;
		}

		if (trimmedText.length < 3) {
			setError("Todo must be at least 3 characters");
			return;
		}

		startTransition(async () => {
			try {
				await addTodoMutation({
					data: {
						text: trimmedText,
						description: description.trim() || undefined,
						priority,
						category,
						dueDate: dueDate ? dueDate.getTime() : undefined,
					},
				});

				// Reset form after successful submission
				setText("");
				setDescription("");
				setPriority("medium");
				setCategory("personal");
				setDueDate(undefined);
				setError("");
				setIsExpanded(false);

				// Revalidate to fetch updated todos
				router.invalidate();
			} catch (err) {
				setError("Failed to add todo. Please try again.");
				console.error("Error adding todo:", err);
			}
		});
	};

	return (
		<form onSubmit={handleSubmit} className="mb-6" noValidate>
			<div className="space-y-4 rounded-lg border border-border bg-card p-4 shadow-sm">
				{/* Title Input */}
				<div className="space-y-2">
					<Label htmlFor="new-todo">Task Title</Label>
					<Input
						id="new-todo"
						type="text"
						value={text}
						onChange={(e) => {
							setText(e.target.value);
							if (error) setError("");
						}}
						placeholder="What needs to be done?"
						className="text-base"
						aria-invalid={error ? "true" : "false"}
						aria-describedby={error ? "new-todo-error" : undefined}
						autoComplete="off"
						spellCheck="true"
					/>
					{error && (
						<p
							id="new-todo-error"
							className="text-sm text-destructive"
							role="alert"
						>
							{error}
						</p>
					)}
				</div>

				{/* Expandable Section */}
				{!isExpanded ? (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => setIsExpanded(true)}
						className="h-8 text-sm text-muted-foreground hover:text-foreground"
					>
						Add details (description, priority, due date...)
					</Button>
				) : (
					<div className="space-y-4">
						{/* Description */}
						<div className="space-y-2">
							<Label htmlFor="new-todo-description">
								Description{" "}
								<span className="text-muted-foreground">(optional)</span>
							</Label>
							<Textarea
								id="new-todo-description"
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								placeholder="Add more details..."
								rows={3}
								spellCheck="true"
							/>
						</div>

						{/* Priority and Category Row */}
						<div className="grid gap-4 sm:grid-cols-2">
							{/* Priority */}
							<div className="space-y-2">
								<Label htmlFor="priority-select">Priority</Label>
								<Select
									value={priority}
									onValueChange={(value: Priority) => setPriority(value)}
								>
									<SelectTrigger id="priority-select">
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

							{/* Category */}
							<div className="space-y-2">
								<Label htmlFor="category-select">Category</Label>
								<Select
									value={category}
									onValueChange={(value: Category) => setCategory(value)}
								>
									<SelectTrigger id="category-select">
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
							<Label>
								Due Date{" "}
								<span className="text-muted-foreground">(optional)</span>
							</Label>
							<Popover>
								<PopoverTrigger asChild>
									<Button
										variant="outline"
										className="w-full justify-start text-left font-normal"
										type="button"
									>
										<CalendarIcon className="mr-2 h-4 w-4" />
										{dueDate ? format(dueDate, "PPP") : "Pick a date"}
									</Button>
								</PopoverTrigger>
								<PopoverContent className="w-auto p-0" align="start">
									<Calendar
										mode="single"
										selected={dueDate}
										onSelect={setDueDate}
										initialFocus
										disabled={(date) =>
											date < new Date(new Date().setHours(0, 0, 0, 0))
										}
									/>
								</PopoverContent>
							</Popover>
							{dueDate && (
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => setDueDate(undefined)}
									className="h-8 text-sm"
								>
									Clear date
								</Button>
							)}
						</div>

						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => setIsExpanded(false)}
							className="h-8 text-sm text-muted-foreground hover:text-foreground"
						>
							Hide details
						</Button>
					</div>
				)}

				{/* Submit Button */}
				<Button type="submit" className="w-full" size="lg" disabled={isPending}>
					{isPending ? "Adding..." : "Add Todo"}
				</Button>
			</div>
		</form>
	);
}
