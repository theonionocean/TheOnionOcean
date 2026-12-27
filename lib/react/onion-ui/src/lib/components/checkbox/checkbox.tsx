import { Check } from "lucide-react";
import { cn } from "../../utils/style";
import { Field, FieldDescription, FieldLabel } from "../field/field";
import { ItemContent, ItemTitle } from "../item/item";

export function Checkbox({
	label,
	description,
	invalid,
	...props
}: {
	label: string;
	description?: string;
	invalid?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
	const invalidClasses = invalid
		? "border-red-500 text-red-500 hover:not-checked:border-red-700"
		: "";

	return (
		<Field orientation="horizontal" className="items-start">
			<FieldLabel className="flex cursor-pointer items-start gap-2">
				<span className="relative mt-0.5 inline-flex size-4 shrink-0">
					<input
						type="checkbox"
						{...props}
						id={props.id}
						className={cn(
							"peer checked:border-brand-800 checked:bg-brand-600 checked:hover:border-brand-800 checked:hover:bg-brand-700 disabled:checked:hover:bg-brand-600 size-4 cursor-pointer appearance-none rounded-xs border border-b-2 border-neutral-700 not-checked:hover:border-neutral-400 disabled:not-checked:hover:border-neutral-700",
							props.className,
							invalidClasses,
						)}
					/>
					<Check className="pointer-events-none absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100" />
				</span>
				<ItemContent className="gap-0.5">
					<ItemTitle
						className={cn(
							"text-heading line-clamp-none text-sm leading-4 font-medium select-none",
							invalidClasses,
						)}
					>
						{label}
					</ItemTitle>
					{description && (
						<FieldDescription className="text-sm text-neutral-600">
							{description}
						</FieldDescription>
					)}
				</ItemContent>
			</FieldLabel>
		</Field>
	);
}
