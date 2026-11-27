import { useEffect, useMemo, useRef, useState } from "react"
import { skillGroups } from "../data/skills"

/**
 * Skills as a 3D network. Each group has a hub; every skill is a node
 * linked to its hub. Picking a group turns its cluster to face you.
 * Drag to spin. Auto-rotation stops with prefers-reduced-motion.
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

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

function layout(groups) {
  const total = groups.reduce((s, g) => s + g.items.length, 0)
  const points = fibonacciSphere(total)
  const centers = fibonacciSphere(groups.length + 2).slice(1, -1)
  const free = new Set(points.map((_, i) => i))
  const tags = []
  const hubs = {}
  groups.forEach((group, gi) => {
    const c = centers[gi]
    const ranked = [...free].sort((a, b) => dot(points[b], c) - dot(points[a], c))
    const own = []
    group.items.forEach((item, ii) => {
      const idx = ranked[ii]
      free.delete(idx)
      own.push(points[idx])
      tags.push({ ...item, group: group.id, p: points[idx] })
    })
    const s = own.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0])
    const len = Math.hypot(...s) || 1
    hubs[group.id] = [(s[0] / len) * 0.55, (s[1] / len) * 0.55, (s[2] / len) * 0.55]
  })
  return { tags, hubs }
}

function shortestAngle(from, to) {
  let d = (to - from) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return from + d
}

export default function Skills() {
  const { tags, hubs } = useMemo(() => layout(skillGroups), [])
  const hubIds = useMemo(() => skillGroups.map((g) => g.id), [])
  const [active, setActive] = useState(null)
  const activeRef = useRef(null)
  const netRef = useRef(null)
  const tagRefs = useRef([])
  const lineRefs = useRef([])
  const hubRefs = useRef([])
  const motion = useRef({ ax: -0.3, ay: 0, vx: 0, vy: 0.0022, target: null, dragging: false })

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const el = netRef.current
    if (!el) return undefined
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const m = motion.current
    if (reduce) m.vy = 0

    let raf = 0
    let visible = true
    let last = null

    function project(p, R, rot) {
      const [x0, y0, z0] = p
      const x1 = x0 * rot.cy + z0 * rot.sy
      const z1 = -x0 * rot.sy + z0 * rot.cy
      const y2 = y0 * rot.cx - z1 * rot.sx
      const z2 = y0 * rot.sx + z1 * rot.cx
      return { x: x1 * R, y: -y2 * R, depth: (z2 + 1) / 2 }
    }

    function draw() {
      const W = el.clientWidth
      const R = W * 0.38
      const half = W / 2
      const rot = { cx: Math.cos(m.ax), sx: Math.sin(m.ax), cy: Math.cos(m.ay), sy: Math.sin(m.ay) }
      const hubPos = {}
      hubIds.forEach((id, i) => {
        const h = project(hubs[id], R, rot)
        hubPos[id] = h
        const node = hubRefs.current[i]
        if (node) {
          node.setAttribute("cx", (half + h.x).toFixed(1))
          node.setAttribute("cy", (half + h.y).toFixed(1))
          node.setAttribute("opacity", (0.3 + h.depth * 0.7).toFixed(2))
        }
      })
      const on = activeRef.current
      tags.forEach((t, i) => {
        const node = tagRefs.current[i]
        const line = lineRefs.current[i]
        const q = project(t.p, R, rot)
        if (node) {
          const scale = 0.7 + q.depth * 0.45
          node.style.transform = `translate(-50%, -50%) translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
          node.style.opacity = (0.25 + q.depth * 0.75).toFixed(3)
          node.style.zIndex = String(Math.round(q.depth * 100))
        }
        if (line) {
          const h = hubPos[t.group]
          line.setAttribute("x1", (half + h.x).toFixed(1))
          line.setAttribute("y1", (half + h.y).toFixed(1))
          line.setAttribute("x2", (half + q.x).toFixed(1))
          line.setAttribute("y2", (half + q.y).toFixed(1))
          const lit = on === t.group
          line.style.stroke = lit ? "var(--teal)" : "var(--ink)"
          line.setAttribute("stroke-opacity", (lit ? 0.9 : 0.05 + q.depth * 0.15).toFixed(2))
        }
      })
    }

    function tick() {
      if (m.target && !m.dragging) {
        m.ax += (m.target.ax - m.ax) * 0.08
        m.ay += (m.target.ay - m.ay) * 0.08
      } else if (!m.dragging) {
        m.ay += m.vy
        m.ax += m.vx
        m.vx *= 0.94
        if (!reduce) m.vy += (0.0022 - m.vy) * 0.02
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
  }, [tags, hubs, hubIds])

  function choose(id) {
    const m = motion.current
    if (active === id) {
      setActive(null)
      m.target = null
      return
    }
    setActive(id)
    const [x, y, z] = hubs[id]
    const yaw = Math.atan2(x, z)
    const pitch = Math.atan2(y, Math.hypot(x, z))
    m.target = { ay: shortestAngle(m.ay, -yaw), ax: pitch }
    m.vy = 0
  }

  const activeGroup = skillGroups.find((g) => g.id === active)

  return (
    <section id="skills" className="band-white">
      <div className="wrap">
        <h2 className="section-title">The stack, as a network.</h2>
        <p className="lede">
          Every node is on my resume or in a public repository. Pick a group to bring its cluster to
          the front, or drag the network to turn it.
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

          <div ref={netRef} className="net" role="img" aria-label={`Network of ${tags.length} skills in ${skillGroups.length} groups`}>
            <svg aria-hidden="true">
              {tags.map((t, i) => (
                <line
                  key={`l-${t.group}-${t.name}`}
                  ref={(n) => {
                    lineRefs.current[i] = n
                  }}
                  strokeWidth="1"
                />
              ))}
              {hubIds.map((id, i) => (
                <circle
                  key={`h-${id}`}
                  ref={(n) => {
                    hubRefs.current[i] = n
                  }}
                  r={active === id ? 7 : 4}
                  style={{ fill: active === id ? "var(--teal)" : "var(--indigo)" }}
                />
              ))}
            </svg>
            {tags.map((tag, i) => (
              <span
                key={`${tag.group}-${tag.name}`}
                ref={(node) => {
                  tagRefs.current[i] = node
                }}
                className={`net-tag ${active ? (tag.group === active ? "is-on" : "is-dim") : ""}`}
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
