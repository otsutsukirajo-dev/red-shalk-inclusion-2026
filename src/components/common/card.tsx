import React from "react";

interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  as?: React.ElementType;
}

const Card = ({ as: Component = "div", title, children, className = "", ...props }: CardProps) => (
  <Component
    className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    {...props}
  >
    {title && <h2 className="mb-3 text-lg font-semibold text-slate-900">{title}</h2>}
    {children}
  </Component>
);

Card.displayName = "Card";

export { Card };
