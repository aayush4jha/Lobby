import { cn } from "@/lib/cn";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-xl bg-bg-card px-4 text-fg placeholder:text-fg-dim hairline",
        "focus:outline-none focus:ring-2 focus:ring-accent/60",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-xl bg-bg-card p-4 text-fg placeholder:text-fg-dim hairline resize-none",
        "focus:outline-none focus:ring-2 focus:ring-accent/60",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={cn("block text-sm font-medium text-fg-muted mb-2", className)}>{children}</label>;
}
