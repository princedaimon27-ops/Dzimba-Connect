/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#12372A", light: "#1F5C45" },
        gold: "#D4A72C",
        cream: "#F7F7F2",
        ink: "#17201C",
        muted: "#6B756F",
        line: "#E4E8E5",
        danger: "#DC2626",
        success: "#16803C",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 12px rgba(18, 55, 42, 0.08)",
      },
    },
  },
  plugins: [],
};