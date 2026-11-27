/**
 * Colour themes. "dark" is the default; "ledger" is the light blockchain palette
 * defined on :root itself.
 * Each id matches a :root[data-theme="..."] block in src/index.css.
 */
export const THEME_STORAGE_KEY = "faizaan-theme-v4"

export const defaultTheme = "dark"

export const themes = [
  { id: "ledger", label: "Ledger", group: "light" },
  { id: "winter", label: "Winter", group: "light" },
  { id: "cupcake", label: "Cupcake", group: "light" },
  { id: "bumblebee", label: "Bumblebee", group: "light" },
  { id: "emerald", label: "Emerald", group: "light" },
  { id: "corporate", label: "Corporate", group: "light" },
  { id: "lofi", label: "Lo-Fi", group: "light" },
  { id: "pastel", label: "Pastel", group: "light" },
  { id: "garden", label: "Garden", group: "light" },
  { id: "retro", label: "Retro", group: "light" },
  { id: "silk", label: "Silk", group: "light" },
  { id: "nord", label: "Nord", group: "light" },
  { id: "autumn", label: "Autumn", group: "light" },
  { id: "black", label: "Black", group: "dark" },
  { id: "night", label: "Night", group: "dark" },
  { id: "dark", label: "Dark", group: "dark" },
  { id: "forest", label: "Forest", group: "dark" },
  { id: "luxury", label: "Luxury", group: "dark" },
  { id: "dracula", label: "Dracula", group: "dark" },
  { id: "business", label: "Business", group: "dark" },
  { id: "coffee", label: "Coffee", group: "dark" },
]

/**
 * Earlier designs of this site, kept as static builds in public/versions/.
 * Rebuild them with: npm run build:versions
 */
export const designs = [
  { id: "blockchain", label: "Blockchain 3D", note: "Current design", path: "" },
  { id: "track", label: "3D running track", note: "Second design", path: "versions/track/index.html" },
  { id: "original", label: "Original editorial", note: "First design", path: "versions/original/index.html" },
]
