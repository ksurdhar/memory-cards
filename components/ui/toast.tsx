"use client"

import { Toaster, toast } from "sonner"

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--color-background)",
            border: "1px solid var(--gray-a6)",
            color: "var(--gray-12)",
          },
          classNames: {
            success: "!text-[var(--green-11)]",
            error: "!text-[var(--red-11)]",
            info: "!text-[var(--blue-11)]",
          },
        }}
      />
    </>
  )
}

export { toast }

export function useToast() {
  return {
    toast: ({
      title,
      description,
      variant = "default",
    }: {
      title: string
      description?: string
      variant?: "default" | "success" | "error" | "info"
    }) => {
      switch (variant) {
        case "success":
          toast.success(title, { description })
          break
        case "error":
          toast.error(title, { description })
          break
        case "info":
          toast.info(title, { description })
          break
        default:
          toast(title, { description })
      }
    },
  }
}
