import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f4f6fa",
        ink: "#17223b",
        navy: "#131e35",
        brand: "#3d4ac9",
      },
    },
  },
} satisfies Config;
