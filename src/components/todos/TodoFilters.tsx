import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type FilterType = "all" | "active" | "completed";

type TodoFiltersProps = {
	filter: FilterType;
	onFilterChange: (filter: FilterType) => void;
	activeCount: number;
	completedCount: number;
	onClearCompleted: () => void;
};

export default function TodoFilters({
	filter,
	onFilterChange,
	activeCount,
	completedCount,
	onClearCompleted,
}: TodoFiltersProps) {
	const filters: { value: FilterType; label: string; count?: number }[] = [
		{ value: "all", label: "All" },
		{ value: "active", label: "Active", count: activeCount },
		{ value: "completed", label: "Completed", count: completedCount },
	];

	return (
		<div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3 shadow-sm">
			{/* Filter Buttons */}
			<div
				role="group"
				aria-label="Filter todos"
				className="flex flex-wrap gap-1"
			>
				{filters.map((f) => (
					<Button
						key={f.value}
						variant={filter === f.value ? "default" : "ghost"}
						size="sm"
						onClick={() => onFilterChange(f.value)}
						aria-current={filter === f.value ? "true" : undefined}
					>
						{f.label}
						{f.count !== undefined && (
							<Badge
								variant={filter === f.value ? "secondary" : "outline"}
								className="ml-1.5"
							>
								{f.count}
							</Badge>
						)}
					</Button>
				))}
			</div>

			{/* Clear Completed Button */}
			{completedCount > 0 && (
				<Button
					variant="ghost"
					size="sm"
					onClick={onClearCompleted}
					className="hover:bg-destructive/10 hover:text-destructive"
					aria-label={`Clear ${completedCount} completed ${completedCount === 1 ? "todo" : "todos"}`}
				>
					Clear Completed
				</Button>
			)}
		</div>
	);
}
