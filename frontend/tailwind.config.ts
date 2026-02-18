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
        // Party colors
        conservative: "#0087DC",
        labour: "#DC241f",
        libdem: "#FAA61A",
        green: "#6AB023",
        ukip: "#70147A",
        independent: "#888888",
      },
    },
  },
  plugins: [],
};

export default config;
