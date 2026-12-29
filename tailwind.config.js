/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./*.html", "./*.js", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        // Brand palette (unchanged identity)
        primary: "#00DCFF", // Bright cyan: signal, links, primary actions
        secondary: "#FF00C1", // Vivid magenta: one emphasis per block
        neutral: "#A0AEC0", // Cool gray: secondary text
        darktext: "#E2E8F0", // Light gray: body text
        hovertxt: "#00DCFF",
        lightbg: "#1A202C", // Dark slate
        cardbg: "#2D3748",
        // Surfaces for the console layout, biased toward the cyan accent
        ink: "#0E131D", // page background
        surface: "#141B27", // panels
        panel: "#1A2230", // raised panels
        line: "rgba(0, 220, 255, 0.16)", // hairlines and grid
      },
      fontFamily: {
        display: ["Orbitron", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Exo 2"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"Share Tech Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        site: "76rem",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
