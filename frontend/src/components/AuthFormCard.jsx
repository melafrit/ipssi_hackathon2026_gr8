import React from "react";

export default function AuthFormCard({ title, subtitle, children, footer }) {
  return (
    <div className="card w-full max-w-md p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-surface-500">{subtitle}</p> : null}
      </div>

      {children}

      {footer ? <div className="mt-5 text-sm text-surface-500">{footer}</div> : null}
    </div>
  );
}
