import { useEffect, useRef, useState } from "react"
import { defaultTheme, designs, THEME_STORAGE_KEY, themes } from "../data/themes"

function readTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) || defaultTheme
  } catch {
    return defaultTheme
  }
}

function applyTheme(id) {
  const root = document.documentElement
  if (id === defaultTheme) root.removeAttribute("data-theme")
  else root.setAttribute("data-theme", id)
}

/** One menu for the colour theme and for switching to earlier designs. */
export default function LookMenu() {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(readTheme)
  const wrapRef = useRef(null)
  const base = import.meta.env.BASE_URL

  useEffect(() => {
    applyTheme(theme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      /* private mode: theme still applies for this visit */
    }
  }, [theme])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        className="btn-line"
        aria-expanded={open}
        aria-controls="look-menu"
        onClick={() => setOpen((v) => !v)}
      >
        Theme
      </button>
      {open ? (
        <div id="look-menu" className="look-menu">
          <p className="look-heading">Colour theme</p>
          <div className="grid grid-cols-2 gap-1" role="radiogroup" aria-label="Colour theme">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={theme === t.id}
                className="look-option"
                onClick={() => setTheme(t.id)}
              >
                <span className="look-swatch" data-swatch={t.id} aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>

          <p className="look-heading mt-4">Design</p>
          <ul>
            {designs.map((d) => (
              <li key={d.id}>
                <a className="look-design" href={`${base}${d.path}`} aria-current={d.id === "blockchain" ? "page" : undefined}>
                  <span className="font-semibold">{d.label}</span>
                  <span className="text-sm" style={{ color: "var(--mute)" }}>
                    {d.note}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
