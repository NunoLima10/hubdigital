import { createTheme, virtualColor } from "@mantine/core";

export const spacing = {
  none: "0",
  xxxs: "0.25rem",
  xxs: "0.375rem",
  xs: "0.625rem",
  sm: "0.75rem",
  md: "1rem",
  lg: "1.25rem",
  xl: "2rem",
  xxl: "2.5rem",
  xxxl: "3rem",
} as const;

// Mirrors the public site (web/src/index.css): a neutral black-and-white base
// with the brand cobalt for links, selection and primary actions, set in Inter.
const light = {
  body: "#ffffff",
  text: "#0a0a0a",
  hover: "#f5f5f5", // gray.0 — default hover
  subtle: "#f0f0f0", // gray.1 — subtle backgrounds, table head
  disabledBG: "#ebebeb",
  border: "#e5e5e5", // matches --border
  inputBorder: "#e0e0e0",
  placeholder: "#a3a3a3",
  dimmed: "#737373", // matches --muted-foreground
  closeX: "#404040",
  unknown: "#262626",
  notificationTitle: "#0a0a0a",
};

const dark = {
  text: "#fafafa",
  closeX: "#d4d4d4",
  dimmed: "#a3a3a3",
  placeholder: "#737373",
  border: "#2a2a2a",
  hover: "#232323",
  surface: "#171717", // matches --card in dark
  body: "#0a0a0a", // matches --background in dark
  bodyDeep: "#050505",
  unknown: "#000000",
};

const fontFamily =
  '"Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const theme = createTheme({
  fontFamily,
  fontFamilyMonospace:
    'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  // Mantine 9 raised "medium" to 600; the site uses 500 for labels and controls.
  fontWeights: { regular: "400", medium: "500", bold: "600" },
  headings: {
    fontFamily,
    fontWeight: "600",
    sizes: {
      h1: { fontSize: "1.875rem", lineHeight: "1.2" },
      h2: { fontSize: "1.5rem", lineHeight: "1.25" },
      h3: { fontSize: "1.25rem", lineHeight: "1.3" },
      h4: { fontSize: "1.0625rem", lineHeight: "1.35" },
      h5: { fontSize: "0.9375rem", lineHeight: "1.4" },
      h6: { fontSize: "0.8125rem", lineHeight: "1.4" },
    },
  },
  defaultRadius: "md",
  radius: {
    xs: "0.25rem",
    sm: "0.375rem",
    md: "0.5rem",
    lg: "0.75rem",
    xl: "1rem",
  },
  shadows: {
    xs: "0 1px 2px rgb(0 0 0 / 0.04)",
    sm: "0 1px 3px rgb(0 0 0 / 0.06), 0 1px 2px rgb(0 0 0 / 0.04)",
    md: "0 4px 12px rgb(0 0 0 / 0.08)",
    lg: "0 10px 30px rgb(0 0 0 / 0.12)",
    xl: "0 20px 50px rgb(0 0 0 / 0.16)",
  },
  white: light.body,
  black: light.text,
  primaryColor: "primary",
  primaryShade: 5,
  cursorType: "pointer",
  defaultGradient: {
    from: "#024bff",
    to: "#4d7fff",
    deg: 135,
  },
  colors: {
    primary: virtualColor({
      name: "primary",
      dark: "primarydark",
      light: "primarylight",
    }),
    // dark mode
    dark: [
      dark.text,
      dark.closeX,
      dark.dimmed,
      dark.placeholder,
      dark.border,
      dark.hover,
      dark.surface,
      dark.body,
      dark.bodyDeep,
      dark.unknown,
    ],

    // light mode
    gray: [
      light.hover,
      light.subtle,
      light.disabledBG,
      light.border,
      light.inputBorder,
      light.placeholder,
      light.dimmed,
      light.closeX,
      light.unknown,
      light.notificationTitle,
    ],
    // Brand cobalt (#024bff), as on the public site.
    primarylight: [
      "#ecf2fe",
      "#d7e3ff",
      "#adc5ff",
      "#7fa3ff",
      "#4d7fff",
      "#024bff", // filled
      "#003fd9", // hover
      "#0033b0",
      "#002787",
      "#001b5e",
    ],
    primarydark: [
      "#e8eeff",
      "#7fa3ff", // outline
      "#adc5ff",
      "#7fa3ff", // light button
      "#7fa3ff", // link
      "#3a6dff", // filled
      "#2c5ce8", // hover
      "#1f47bd",
      "#163491",
      "#0d2366",
    ],
  },
  spacing,
});
