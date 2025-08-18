"use client";

import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      position="top-right"
      expand={true}
      richColors={true}
      closeButton={true}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#1e293b", 
          "--normal-border": "rgba(0, 0, 0, 0.1)",
          "--success-bg": "#f0fdf4",
          "--success-text": "#15803d",
          "--success-border": "#22c55e",
          "--error-bg": "#fef2f2", 
          "--error-text": "#dc2626",
          "--error-border": "#ef4444",
          "--warning-bg": "#fefce8",
          "--warning-text": "#a16207",
          "--warning-border": "#eab308",
          "--info-bg": "#eff6ff",
          "--info-text": "#1d4ed8", 
          "--info-border": "#3b82f6",
        } as React.CSSProperties
      }
      toastOptions={{
        style: {
          background: "#ffffff",
          color: "#1e293b",
          border: "1px solid rgba(0, 0, 0, 0.1)",
          borderRadius: "0.75rem",
          boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
          fontSize: "0.875rem",
          fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        className: "toast-custom",
        duration: 4000,
      }}
      {...props}
    />
  );
};

export { Toaster };