import { LoaderIcon } from "lucide-react";
import { cn } from "../../utils/style";

export function Spinner({
	size = "default",
	...props
}: React.ComponentProps<"svg"> & {
	size?: "xs" | "sm" | "default" | "lg" | "xl";
}) {
	const sizeClasses = {
		xs: "size-2",
		sm: "size-3",
		default: "size-4",
		lg: "size-6",
		xl: "size-8",
	};

	return (
		<LoaderIcon
			role="status"
			aria-label="Loading"
			className={cn("animate-spin", sizeClasses[size], props.className)}
			{...props}
		/>
	);
}
