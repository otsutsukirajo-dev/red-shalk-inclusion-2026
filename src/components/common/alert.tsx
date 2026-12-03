/**
 * Composant d'alerte pour les messages de succès, d'erreur, d'avertissement et d'information.
 *
 * @param props.variant - Variante de l'alert (default, success, warning, error, info)
 * @param props.children - Message de l'alert
 * @param props.className - Classes CSS supplémentaires
 */
import type { ReactNode } from "react";

interface AlertProps {
  variant?: "default" | "success" | "warning" | "error" | "info";
  children: ReactNode;
  className?: string;
}

const Alert = ({ variant = "default", children, className }: AlertProps) => {
  const variants = {
    default: "border-slate-200 bg-slate-50 text-slate-700",
    success: "border-green-100 bg-green-50 text-green-800",
    warning: "border-yellow-100 bg-yellow-50 text-yellow-800",
    error: "border-red-100 bg-red-50 text-red-800",
    info: "border-blue-100 bg-blue-50 text-blue-800",
  };

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-lg border p-4 text-sm leading-6 ${variants[variant]} ${className || ""}`}
    >
      {children}
    </div>
  );
};

Alert.displayName = "Alert";

export { Alert };