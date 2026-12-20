"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
}) {
  const Comp = asChild ? React.Fragment : "button";
  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variant === "default"
          ? "bg-primary text-primary-foreground hover:bg-primary/90"
          : variant === "destructive"
            ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            : variant === "outline"
              ? "border border-input hover:bg-accent hover:text-accent-foreground"
              : variant === "secondary"
                ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                : variant === "ghost"
                  ? "hover:bg-accent hover:text-accent-foreground"
                  : "text-primary underline-offset-4 hover:underline",
        size === "default" ? "h-9 px-4 py-2" : size === "sm" ? "h-8 px-3 text-xs" : size === "lg" ? "h-10 px-8" : "h-9 w-9",
        className
      )}
      disabled={disabled}
      {...props}
    />
  );
}

export function Input({
  className,
  type,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-sm border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)} {...props} />;
}

export function Separator({ className, ...props }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn("bg-border", className)} {...props} />;
}
