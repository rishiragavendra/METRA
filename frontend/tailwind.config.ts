import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        app: {
          bg: "#EEF2F6",
          surface: "#F8FAFC",
          card: "#FFFFFF",
          navy: "#172336",
          navySecondary: "#223149",
          navyElevated: "#2C3E5B",
          border: "#D8E0EA",
          borderSubtle: "#E6ECF2",
          textPrimary: "#172033",
          textSecondary: "#59687B",
          textMuted: "#8491A3",
        },
        metra: {
          blue: "#2F6FED",
          blueLight: "#EBF2FF",
          blueHover: "#2559C7",
          teal: "#159A9C",
          tealLight: "#E6F6F6",
          green: "#1E9B6C",
          greenLight: "#E8F7F0",
          warning: "#D99420",
          warningLight: "#FEF7EB",
          critical: "#D84B4B",
          criticalLight: "#FDECEC",
          purple: "#7C3AED",
          purpleLight: "#F3EEFE",
        },
      },
      fontFamily: {
        mono: ["var(--font-mono)", "JetBrains Mono", "SF Mono", "Menlo", "monospace"],
        sans: ["var(--font-sans)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.65rem", { lineHeight: "0.85rem" }],
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.8125rem", { lineHeight: "1.15rem" }],
        base: ["0.875rem", { lineHeight: "1.25rem" }],
        lg: ["1rem", { lineHeight: "1.5rem" }],
        xl: ["1.125rem", { lineHeight: "1.6rem" }],
        "2xl": ["1.25rem", { lineHeight: "1.75rem" }],
        "3xl": ["1.5rem", { lineHeight: "2rem" }],
      },
      borderRadius: {
        DEFAULT: "0.375rem",
        sm: "0.25rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "0.875rem",
      },
      boxShadow: {
        subtle: "0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)",
        card: "0 1px 3px 0 rgba(23, 35, 54, 0.04), 0 4px 6px -2px rgba(23, 35, 54, 0.02)",
        elevated: "0 4px 12px 0 rgba(23, 35, 54, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
