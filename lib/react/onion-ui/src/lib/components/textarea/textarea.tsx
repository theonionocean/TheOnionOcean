import { cn } from "../../utils/style";
import { Field, FieldDescription, FieldLabel } from "../field/field";

export function Textarea({
	label,
	description,
	errorMessage,
	required,
	...props
}: {
	label: string;
	description?: string;
	errorMessage?: string;
	required?: boolean;
} & React.ComponentPropsWithoutRef<"textarea">) {
	const errorMessageClasses =
		"text-danger-500 border-danger-500 focus:border-danger-500 hover:border-danger-500 focus:outline-offset-2 focus:outline-2 focus:outline-danger-500";

	return (
		<Field orientation="vertical" className="w-full">
			<FieldLabel
				id={props.id}
				errorMessage={errorMessage}
				required={required}
				className="w-full"
			>
				<span
					className={cn(
						"bg-background absolute top-0 left-3 -translate-y-1/2 px-1.5 text-sm font-bold",
						required && "after:text-danger-500 after:content-['_*']",
						errorMessage && errorMessageClasses,
						props.className,
					)}
				>
					{label}
				</span>
				<textarea
					id={props.id}
					disabled={props.disabled}
					{...props}
					className={cn(
						"border-brand-800 hover:border-brand-700 w-full rounded-md border border-b-2 px-3 py-2 text-base",
						props.disabled &&
							"disabled:cursor-not-allowed disabled:border-neutral-400 disabled:text-neutral-500",
						errorMessage && errorMessageClasses,
					)}
				/>
			</FieldLabel>
			{errorMessage && (
				<FieldDescription className={errorMessageClasses}>
					{errorMessage}
				</FieldDescription>
			)}
			{description && (
				<FieldDescription className="text-sm text-neutral-600">
					{description}
				</FieldDescription>
			)}
		</Field>
	);
}

// export function Textarea({
// 	className,
// 	...props
// }: React.ComponentPropsWithoutRef<"textarea">) {
// 	return (
// 		<textarea
// 			className={cn(
// 				"border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
// 				className,
// 			)}
// 			{...props}
// 		/>
// 	);
// }
