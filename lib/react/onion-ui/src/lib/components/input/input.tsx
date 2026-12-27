import { cn } from "../../utils/style";
import { Field, FieldDescription, FieldLabel } from "../field/field";

export function Input({
	...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
	return (
		<input
			type={props.type || "text"}
			{...props}
			id={props.id}
			className={cn(
				"border-brand-800 hover:border-brand-700 focus:border-brand-700 h-9 rounded-md border border-b-2 px-3 py-2 text-base placeholder:text-neutral-500 disabled:cursor-not-allowed disabled:border-neutral-400 disabled:text-neutral-500",
				props.className,
			)}
		/>
	);
}

export function FieldInput({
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
} & React.InputHTMLAttributes<HTMLInputElement>) {
	const errorMessageClasses =
		"text-danger-500 border-danger-500 focus:border-danger-500";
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
						"bg-background absolute top-0 left-3 -translate-y-1/2 px-1.5 text-sm font-bold after:content-['_*']",
						required && "after:text-danger-500",
						errorMessage && errorMessageClasses,
						props.className,
					)}
				>
					{label}
				</span>
				<Input
					id={props.id}
					{...props}
					className={cn("w-full", errorMessage && errorMessageClasses)}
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
