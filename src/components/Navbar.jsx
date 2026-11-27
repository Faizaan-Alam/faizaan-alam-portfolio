import { useEffect, useState } from "react"
import { nav, personal } from "../data/personal"
import LookMenu from "./LookMenu"

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={`nav ${solid || open ? "is-solid" : ""}`}>
      <div className="mx-auto flex h-16 max-w-[76rem] items-center justify-between gap-6 px-[var(--gutter)]">
        <a href="#top" className="display text-2xl" style={{ color: "var(--ink)" }}>
          FA
        </a>

        <nav className="hidden lg:block" aria-label="Primary">
          <ul className="flex gap-5 text-[0.95rem] font-medium xl:gap-7">
            {nav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <LookMenu />
          <a
            href={personal.resumePath}
            className="btn-run hidden sm:inline-flex"
            target="_blank"
            rel="noopener noreferrer"
          >
            Resume
          </a>
          <button
            type="button"
            className="btn-line lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t px-[var(--gutter)] pb-8 lg:hidden"
          style={{ borderColor: "var(--line)", background: "var(--bg)", minHeight: "calc(100dvh - 4rem)" }}
        >
          <ul className="pt-4">
            {nav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={close} className="display block py-2 text-5xl">
                  {item.label}
                </a>
              </li>
            ))}
            <li className="mt-6">
              <a href={personal.resumePath} className="btn-run" target="_blank" rel="noopener noreferrer" onClick={close}>
                Resume
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
