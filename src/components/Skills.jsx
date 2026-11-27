import { useEffect, useMemo, useRef, useState } from "react"
import { skillGroups } from "../data/skills"

/**
 * Skills as a 3D sphere of tags. Each group occupies its own region of
 * the sphere, so picking a group rotates that region to face you.
 * Drag to spin it. Auto-rotation stops with prefers-reduced-motion.
 */

function fibonacciSphere(n) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r])
  }
  return pts
}

function layout(groups) {
  const total = groups.reduce((s, g) => s + g.items.length, 0)
  const points = fibonacciSphere(total)
  const centers = fibonacciSphere(groups.length + 2).slice(1, -1)
  const free = new Set(points.map((_, i) => i))
  const tags = []
  groups.forEach((group, gi) => {
    const c = centers[gi]
    const ranked = [...free].sort((a, b) => {
      const da = points[a][0] * c[0] + points[a][1] * c[1] + points[a][2] * c[2]
      const db = points[b][0] * c[0] + points[b][1] * c[1] + points[b][2] * c[2]
      return db - da
    })
    group.items.forEach((item, ii) => {
      const idx = ranked[ii]
      free.delete(idx)
      tags.push({ ...item, group: group.id, p: points[idx] })
    })
  })
  const centroids = {}
  groups.forEach((g) => {
    const own = tags.filter((t) => t.group === g.id)
    const s = own.reduce((a, t) => [a[0] + t.p[0], a[1] + t.p[1], a[2] + t.p[2]], [0, 0, 0])
    centroids[g.id] = s
  })
  return { tags, centroids }
}

function shortestAngle(from, to) {
  let d = (to - from) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return from + d
}

export default function Skills() {
  const { tags, centroids } = useMemo(() => layout(skillGroups), [])
  const [active, setActive] = useState(null)
  const sphereRef = useRef(null)
  const tagRefs = useRef([])
  const equatorRef = useRef(null)
  const motion = useRef({ ax: -0.3, ay: 0, vx: 0, vy: 0.0025, target: null, dragging: false })

  useEffect(() => {
    const el = sphereRef.current
    if (!el) return undefined
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const m = motion.current
    if (reduce) m.vy = 0

    let raf = 0
    let visible = true
    let last = null

    function draw() {
      const R = el.clientWidth * 0.4
      const cx = Math.cos(m.ax)
      const sx = Math.sin(m.ax)
      const cy = Math.cos(m.ay)
      const sy = Math.sin(m.ay)
      tags.forEach((t, i) => {
        const node = tagRefs.current[i]
        if (!node) return
        const [x0, y0, z0] = t.p
        // rotate Y, then X
        const x1 = x0 * cy + z0 * sy
        const z1 = -x0 * sy + z0 * cy
        const y2 = y0 * cx - z1 * sx
        const z2 = y0 * sx + z1 * cx
        const depth = (z2 + 1) / 2 // 0 back, 1 front
        const scale = 0.62 + depth * 0.6
        node.style.transform = `translate(-50%, -50%) translate3d(${(x1 * R).toFixed(1)}px, ${(-y2 * R).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
        node.style.opacity = (0.18 + depth * 0.82).toFixed(3)
        node.style.zIndex = String(Math.round(depth * 100))
      })
      if (equatorRef.current) {
        equatorRef.current.style.transform = `scaleY(${Math.abs(Math.sin(m.ax)).toFixed(3)})`
      }
    }

    function tick() {
      if (m.target && !m.dragging) {
        m.ax += (m.target.ax - m.ax) * 0.08
        m.ay += (m.target.ay - m.ay) * 0.08
      } else if (!m.dragging) {
        m.ay += m.vy
        m.ax += m.vx
        m.vx *= 0.94
        if (!reduce) m.vy += (0.0025 - m.vy) * 0.02
        m.ax = Math.max(-1.3, Math.min(1.3, m.ax))
      }
      draw()
      if (visible) raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(tick)
    })
    io.observe(el)

    function down(e) {
      m.dragging = true
      m.target = null
      last = { x: e.clientX, y: e.clientY }
      el.setPointerCapture(e.pointerId)
    }
    function move(e) {
      if (!m.dragging || !last) return
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      last = { x: e.clientX, y: e.clientY }
      m.ay += dx * 0.008
      m.ax = Math.max(-1.3, Math.min(1.3, m.ax - dy * 0.008))
      m.vy = dx * 0.002
      m.vx = -dy * 0.002
      draw()
    }
    function up() {
      m.dragging = false
      last = null
    }
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    draw()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
  }, [tags])

  function choose(id) {
    const m = motion.current
    if (active === id) {
      setActive(null)
      m.target = null
      return
    }
    setActive(id)
    const [x, y, z] = centroids[id]
    const yaw = Math.atan2(x, z)
    const pitch = Math.atan2(y, Math.hypot(x, z))
    m.target = { ay: shortestAngle(m.ay, -yaw), ax: pitch }
    m.vy = 0
  }

  const activeGroup = skillGroups.find((g) => g.id === active)

  return (
    <section id="skills" className="band">
      <div className="wrap">
        <h2 className="section-title">What I build with.</h2>
        <p className="lede">
          Every tag here is on my resume or in a public repository. Pick a group to bring it to the
          front, or drag the sphere to spin it.
        </p>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <ul>
              {skillGroups.map((group) => (
                <li key={group.id}>
                  <button
                    type="button"
                    className="group-btn"
                    aria-pressed={active === group.id}
                    onClick={() => choose(group.id)}
                  >
                    <span>{group.title}</span>
                    <span className="count">{group.items.length}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6 min-h-[10rem]" aria-live="polite">
              {activeGroup ? (
                <dl className="grid gap-3 text-[0.95rem]">
                  {activeGroup.items.map((item) => (
                    <div key={item.name}>
                      <dt className="font-semibold">{item.name}</dt>
                      <dd style={{ color: "var(--mute)" }}>{item.evidence}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-[0.95rem]" style={{ color: "var(--mute)" }}>
                  Choose a group to see where each skill was used.
                </p>
              )}
            </div>
          </div>

          <div
            ref={sphereRef}
            className="sphere"
            role="img"
            aria-label={`Rotating sphere of ${tags.length} skills`}
          >
            <div className="sphere-core" />
            <div className="sphere-ring" />
            <div ref={equatorRef} className="sphere-equator" />
            {tags.map((tag, i) => (
              <span
                key={`${tag.group}-${tag.name}`}
                ref={(node) => {
                  tagRefs.current[i] = node
                }}
                className={`sphere-tag ${
                  active ? (tag.group === active ? "is-on" : "is-dim") : ""
                }`}
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
