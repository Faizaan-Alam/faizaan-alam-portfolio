import { useEffect, useState } from "react"
import { nav } from "../data/personal"

/**
 * Scroll progress drawn as a 100m race: 0m at the top of the page,
 * 100m at the bottom. Each section sits at the distance where it starts.
 */
export default function DistanceRail() {
  const [progress, setProgress] = useState(0)
  const [marks, setMarks] = useState([])

  useEffect(() => {
    function measure() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setMarks(
        nav
          .map((item) => {
            const el = document.getElementById(item.id)
            if (!el || max <= 0) return null
            const top = el.getBoundingClientRect().top + window.scrollY
            return { ...item, at: Math.min(1, Math.max(0, top / max)) }
          })
          .filter(Boolean),
      )
    }
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }
    measure()
    onScroll()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", measure)
    }
  }, [])

  const metres = Math.round(progress * 100)

  return (
    <>
      <div className="mobile-progress" style={{ width: `${progress * 100}%` }} aria-hidden="true" />
      <nav className="rail" aria-label="Page progress">
        <div className="rail-line" />
        <div className="rail-fill" style={{ height: `${progress * 100}%` }} />
        <div className="rail-runner" style={{ top: `${progress * 100}%` }} />
        {marks.map((m) => (
          <a
            key={m.id}
            href={`#${m.id}`}
            className={`rail-tick ${progress >= m.at - 0.005 ? "is-passed" : ""}`}
            style={{ top: `${m.at * 100}%` }}
          >
            <span className="rail-label">{m.label}</span>
            {Math.round(m.at * 100)}m
          </a>
        ))}
        <p className="rail-readout" aria-live="off">
          {metres}m
        </p>
      </nav>
    </>
  )
}
