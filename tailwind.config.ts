import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    // `xs` dipakai di beberapa komponen (mis. label tombol di reader) tapi sebelumnya belum didefinisikan
    screens: {
      xs: "420px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        border: "hsl(var(--border))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        // palet brand (sesuai referensi: lime neon + tinta hitam)
        // warna semantik: berubah otomatis di mode terang / gelap (lihat globals.css)
        ink: "rgb(var(--ink) / <alpha-value>)", // teks & garis tebal
        paper: "rgb(var(--paper) / <alpha-value>)", // permukaan kartu
        block: "rgb(var(--block) / <alpha-value>)", // blok solid (tombol, nomor chapter)
        blocktext: "rgb(var(--blocktext) / <alpha-value>)", // teks di atas blok solid
        band: "rgb(var(--band) / <alpha-value>)", // band section (komentar)
        jet: "#0a0a0a", // hitam tetap (reader & footer)
        lime: {
          DEFAULT: "#b6ff00",
          pale: "rgb(var(--pale) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        sticker: "4px 4px 0 0 rgb(var(--ink))",
        "sticker-lg": "8px 8px 0 0 rgb(var(--ink))",
        "sticker-white": "4px 4px 0 0 #ffffff",
        "sticker-lime": "4px 4px 0 0 #b6ff00",
      },
      backdropBlur: {
        glass: "16px",
      },
      keyframes: {
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // satu momen masuk di hero: cover "ditempel" lalu burst meletus
        "stick-in": {
          "0%": { opacity: "0", transform: "translateY(-28px) rotate(-9deg) scale(1.06)" },
          "70%": { opacity: "1", transform: "translateY(4px) rotate(-2deg) scale(0.99)" },
          "100%": { opacity: "1", transform: "translateY(0) rotate(-3deg) scale(1)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.94) translateY(8px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "burst-pop": {
          "0%": { opacity: "0", transform: "scale(0) rotate(-40deg)" },
          "70%": { opacity: "1", transform: "scale(1.15) rotate(14deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(10deg)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        "slide-up": "slide-up 0.4s ease-out",
        "stick-in": "stick-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pop-in": "pop-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both",
        "burst-pop": "burst-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) 0.45s both",
      },
    },
  },
  plugins: [],
};

export default config;
