/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        manga: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#1e293b",
          800: "#0f172a",
          900: "#0a0e17",
          primary: "#22c55e",
          secondary: "#f97316",
          success: "#22c55e",
          warning: "#f97316",
          info: "#3b82f6",
          error: "#ef4444",
        },
        terre: {
          50: "#fdf4f0",
          100: "#fdf0e5",
          200: "#fcc9b0",
          300: "#fbb6a7",
          400: "#fa8771",
          500: "#f46747",
          600: "#e85d3d",
          700: "#dc4a33",
          800: "#c2410c",
          900: "#9d2c07",
        },
      },
    },
  },
  plugins: [],
}