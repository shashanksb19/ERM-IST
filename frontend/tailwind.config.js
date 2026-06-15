/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        bg: "#0D1117",
        surface: "#161B22",
        elevated: "#1C2128",
        border: "#30363D",
        accent: "#2563EB",
        "accent-hover": "#1D4ED8",
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        "text-primary": "#E6EDF3",
        "text-muted": "#8B949E",
        "text-disabled": "#484F58",
      },
    },
  },
  plugins: [],
}
