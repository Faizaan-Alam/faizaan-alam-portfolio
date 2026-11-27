import gsap from "gsap"
import { useEffect, useRef } from "react"

/**
 * A 30-second motion piece on a 1920x1080 stage, scaled to fit.
 * One block is the subject the whole way through: it becomes a contract,
 * a wallet, an identity badge, a model score, and finally a chain.
 * Scenes hand over through objects (no cuts); a cursor drives each action;
 * the background turns dark when the badge opens into the data scene.
 * Everything runs on one GSAP timeline (no clocks, no randomness),
 * so it can be scrubbed with ?debug=1 and loops cleanly.
 */

const C = { x: 960, y: 560 }
const INK = "#0e1726"
const TEAL_DEEP = "#0b7a6b"

const pts = (arr) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")

function cube(cx, cy, s) {
  const k = 0.866 * s
  return {
    top: pts([[cx, cy - s], [cx + k, cy - s / 2], [cx, cy], [cx - k, cy - s / 2]]),
    left: pts([[cx - k, cy - s / 2], [cx, cy], [cx, cy + s], [cx - k, cy + s / 2]]),
    right: pts([[cx, cy], [cx + k, cy - s / 2], [cx + k, cy + s / 2], [cx, cy + s]]),
  }
}

function slab(cx, cy, w, h, d) {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const y0 = cy - h / 2
  const y1 = cy + h / 2
  return {
    top: pts([[x0, y0], [x0 + d, y0 - d], [x1 + d, y0 - d], [x1, y0]]),
    left: pts([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]),
    right: pts([[x1, y0], [x1 + d, y0 - d], [x1 + d, y1 - d], [x1, y1]]),
  }
}

const CHAIN_X = [360, 600, 840, 1080, 1320, 1560]
const CHAIN_Y = (i) => (i % 2 === 0 ? 430 : 380)

const POINT = cube(C.x, C.y, 0.01)
const CUBE = cube(C.x, C.y, 170)
const CARD = slab(C.x, C.y, 600, 360, 28)
const EDGE = slab(C.x, C.y, 8, 360, 28)
const BADGE = slab(C.x, C.y, 380, 500, 28)
const LINK_START = cube(CHAIN_X[2], CHAIN_Y(2), 0.01)
const LINK = cube(CHAIN_X[2], CHAIN_Y(2), 70)

const SEEDS = [
  "orbit", "maple", "signal", "copper", "lantern", "drift",
  "harbor", "velvet", "quartz", "ember", "meadow", "anchor",
]
const SEED_POS = [
  [150, 170], [520, 120], [880, 150], [1620, 430], [1640, 640], [1540, 880],
  [1160, 960], [700, 980], [230, 880], [110, 560], [400, 370], [1300, 800],
]

const AXES = ["Performance", "Robustness", "Efficiency", "Explainability", "Reproducibility"]
const RADAR = { x: 1260, y: 600, r: 230 }
function radarPoint(i, r) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
  return [RADAR.x + Math.cos(a) * r, RADAR.y + Math.sin(a) * r]
}
const RADAR_ZERO = pts(AXES.map((_, i) => radarPoint(i, 2)))
const RADAR_DATA = pts([0.86, 0.72, 0.8, 0.92, 0.78].map((v, i) => radarPoint(i, RADAR.r * v)))

const SOLIDITY = [
  "contract Registry {",
  "  mapping(address => Role) roles;",
  "  function grant(address who, Role r)",
  "    external onlyAdmin { roles[who] = r; }",
  "}",
]

// Where the cursor clicks.
const CLICK_CUBE = [C.x + 20, C.y - 90]
const CLICK_GEN = [C.x + 160, C.y + 128]
const CLICK_VERIFY = [C.x, C.y + 196]
const CLICK_CTA = [C.x, 905]

function Words({ text, className, style }) {
  return (
    <p className={`t ${className}`} style={style}>
      {text.split(" ").map((w, i) => (
        <span key={`${w}-${i}`} className="wd" style={{ display: "inline-block", marginRight: "0.26em" }}>
          {w}
        </span>
      ))}
    </p>
  )
}

export default function MotionReel() {
  const boxRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    const box = boxRef.current
    const stage = stageRef.current
    if (!box || !stage) return undefined

    const fit = () => {
      stage.style.transform = `scale(${box.clientWidth / 1920})`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let io

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(stage)
      const faces = [q(".f-top")[0], q(".f-left")[0], q(".f-right")[0]]
      const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power3.out" } })

      const morph = (shape, at, dur, ease = "power3.inOut") => {
        const v = [shape.top, shape.left, shape.right]
        faces.forEach((f, i) => tl.to(f, { attr: { points: v[i] }, duration: dur, ease }, at))
      }
      const wordsIn = (sel, at) => {
        tl.set(q(sel), { opacity: 1 }, at)
        tl.fromTo(
          q(`${sel} .wd`),
          { opacity: 0, y: 28, filter: "blur(16px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, stagger: 0.09 },
          at,
        )
      }
      const labelIn = (sel, at, dx = -40) =>
        tl.fromTo(q(sel), { opacity: 0, x: dx, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.6 }, at)
      const out = (sel, at, to = { x: 50 }) =>
        tl.to(q(sel), { opacity: 0, filter: "blur(14px)", ...to, duration: 0.4, ease: "power2.in" }, at)
      const cursorTo = ([x, y], at, dur = 0.75) =>
        tl.to(q(".cursor"), { left: x, top: y, duration: dur, ease: "power3.inOut" }, at)
      const click = ([x, y], at) => {
        tl.to(q(".cursor"), { scale: 0.8, duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" }, at)
        tl.set(q(".ripple"), { left: x - 50, top: y - 50 }, at)
        tl.fromTo(q(".ripple"), { opacity: 0.8, scale: 0.2 }, { opacity: 0, scale: 1.6, duration: 0.55, ease: "power2.out" }, at)
      }

      // Initial state
      faces.forEach((f, i) => gsap.set(f, { attr: { points: [POINT.top, POINT.left, POINT.right][i], fill: ["#5fe0cc", "#0f9d8a", "#0a6b60"][i] } }))
      gsap.set(q(".t, .w, .code-line, .seed, .card-ui, .addr, .badge-ui, .stamp, .radar, .r-label, .cc, .lk, .glow, .cursor, .ripple, .cta"), { opacity: 0 })
      gsap.set(q(".world"), { scale: 1, x: 0, y: 0, rotation: 0 })
      gsap.set(q(".lk"), { strokeDashoffset: 240 })
      gsap.set(q(".rdata"), { attr: { points: RADAR_ZERO } })
      gsap.set(q(".cursor"), { left: 1700, top: 1000 })

      // Background: drifting light blobs, live grain on the dark layer.
      tl.to(q(".b1"), { x: 380, y: 160, duration: 15, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0)
      tl.to(q(".b2"), { x: -420, y: -120, duration: 10, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0)
      tl.to(q(".b3"), { x: 260, y: -220, scale: 1.25, duration: 7.5, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0)
      tl.fromTo(q(".grain"), { backgroundPosition: "0px 0px" }, { backgroundPosition: "-900px 600px", duration: 30, ease: "steps(90)" }, 0)
      tl.fromTo(q(".dark"), { clipPath: "inset(310px 770px 270px 770px round 24px)", opacity: 0 }, { opacity: 0, duration: 0.01 }, 0)
      tl.fromTo(q(".light2"), { clipPath: `circle(0px at ${CHAIN_X[2]}px ${CHAIN_Y(2)}px)` }, { clipPath: `circle(0px at ${CHAIN_X[2]}px ${CHAIN_Y(2)}px)`, duration: 0.01 }, 0)

      // 0 – 3.6  A point of light commits as a block; the cursor taps it.
      tl.fromTo(q(".glow"), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.7 }, 0.1)
      tl.to(q(".glow"), { scale: 2.4, opacity: 0, duration: 0.8, ease: "power2.in" }, 0.8)
      morph(CUBE, 0.9, 1.0, "back.out(1.6)")
      wordsIn(".t1", 1.3)
      tl.to(q(".cursor"), { opacity: 1, duration: 0.3 }, 1.8)
      cursorTo(CLICK_CUBE, 1.9, 0.8)
      click(CLICK_CUBE, 2.75)
      out(".t1", 3.0, { y: 30, x: 0 })

      // 3.6 – 7.4  Close-up: the block writes a contract.
      tl.to(q(".world"), { scale: 1.22, x: -170, y: 40, duration: 1.0, ease: "power3.inOut" }, 2.9)
      tl.to(q(".cursor"), { opacity: 0, duration: 0.25 }, 3.1)
      wordsIn(".t2", 3.5)
      labelIn(".w2", 3.9)
      q(".code-line").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, x: -120, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.5 }, 3.8 + i * 0.28)
      })
      tl.to(q(".code-line"), { opacity: 0, x: 100, filter: "blur(12px)", duration: 0.35, stagger: 0.04, ease: "power2.in" }, 6.9)
      out(".t2, .w2", 7.0, { y: -30, x: 0 })

      // 7.4 – 11.3  Pull out and whip: the block becomes a wallet; seed words pour in.
      tl.to(q(".world"), { scale: 1, x: 0, y: 0, rotation: -6, duration: 0.45, ease: "power3.in" }, 7.3)
      tl.to(q(".world"), { rotation: 0, duration: 0.55, ease: "power3.out" }, 7.75)
      tl.to(q(".world"), { filter: "blur(6px)", duration: 0.18 }, 7.5)
      tl.to(q(".world"), { filter: "blur(0px)", duration: 0.3 }, 7.7)
      morph(CARD, 7.5, 0.7)
      tl.set(faces[1], { attr: { fill: "url(#cardGrad)" } }, 7.85)
      q(".seed").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 7.9 + i * 0.05)
        tl.to(el, { left: C.x - 60, top: C.y - 24, scale: 0.1, opacity: 0, duration: 0.6, ease: "power3.in" }, 8.9 + i * 0.04)
      })
      tl.fromTo(q(".card-ui"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, 9.4)
      wordsIn(".t3", 8.0)
      labelIn(".w3", 8.4, 40)
      tl.to(q(".cursor"), { opacity: 1, duration: 0.25 }, 9.5)
      cursorTo(CLICK_GEN, 9.5, 0.7)
      click(CLICK_GEN, 10.25)
      tl.to(q(".gen"), { opacity: 0, duration: 0.2 }, 10.35)
      tl.fromTo(q(".addr"), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.12 }, 10.4)
      out(".t3, .w3", 11.0, { x: 60 })
      tl.to(q(".card-ui, .addr"), { opacity: 0, duration: 0.2 }, 11.1)

      // 11.3 – 15.1  The card flips into an identity badge; the cursor verifies it.
      morph(EDGE, 11.3, 0.3, "power2.in")
      morph(BADGE, 11.6, 0.4, "power2.out")
      tl.fromTo(q(".badge-ui"), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45 }, 12.0)
      wordsIn(".t4", 12.1)
      labelIn(".w4", 12.5)
      cursorTo(CLICK_VERIFY, 12.6, 0.7)
      click(CLICK_VERIFY, 13.35)
      q(".stamp").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, scale: 2.2, rotation: -18 + i * 9 }, { opacity: 1, scale: 1, rotation: -8 + i * 6, duration: 0.32, ease: "back.out(2.4)" }, 13.45 + i * 0.28)
      })
      tl.to(q(".cursor"), { opacity: 0, duration: 0.25 }, 14.4)
      out(".t4, .w4", 14.7, { x: -60 })
      tl.to(q(".badge-ui, .stamp"), { opacity: 0, scale: 0.85, duration: 0.25, ease: "power2.in" }, 14.8)

      // 15.1 – 16.3  The badge opens into the dark data world.
      tl.set(q(".dark"), { opacity: 1 }, 15.05)
      tl.to(q(".dark"), { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 1.0, ease: "power3.inOut" }, 15.1)
      morph(POINT, 15.1, 0.5, "power2.in")

      // 16.3 – 21.2  Models you can explain: a score draws itself.
      tl.fromTo(q(".radar"), { opacity: 0, scale: 0.7, transformOrigin: `${RADAR.x}px ${RADAR.y}px` }, { opacity: 1, scale: 1, duration: 0.6 }, 16.2)
      tl.to(q(".rdata"), { attr: { points: RADAR_DATA }, duration: 1.6, ease: "elastic.out(1, 0.6)" }, 16.7)
      tl.fromTo(q(".r-label"), { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.1 }, 16.9)
      wordsIn(".t5", 16.5)
      labelIn(".w5", 16.9)
      tl.to(q(".world"), { scale: 1.06, duration: 4.5, ease: "sine.inOut" }, 16.3)
      out(".t5, .w5", 20.6, { y: -40, x: 0 })
      tl.to(q(".radar, .r-label"), { opacity: 0, scale: 0.9, duration: 0.3, ease: "power2.in" }, 20.7)

      // 21.2 – 26  Light returns from a new block; the chain assembles; the name lands.
      tl.to(q(".world"), { scale: 1, duration: 0.5 }, 21.0)
      morph(LINK_START, 21.0, 0.01)
      tl.to(q(".light2"), { clipPath: `circle(2300px at ${CHAIN_X[2]}px ${CHAIN_Y(2)}px)`, duration: 1.1, ease: "power3.in" }, 21.2)
      morph(LINK, 21.4, 0.6, "back.out(1.6)")
      tl.set(faces[1], { attr: { fill: "#0f9d8a" } }, 21.4)
      q(".cc").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, y: -240 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.5)" }, 22.2 + i * 0.16)
      })
      tl.set(q(".lk"), { opacity: 1 }, 22.7)
      tl.to(q(".lk"), { strokeDashoffset: 0, duration: 0.45, stagger: 0.14, ease: "power2.out" }, 22.8)
      tl.fromTo(q(".world"), { scale: 1.08 }, { scale: 0.98, duration: 5.5, ease: "sine.inOut" }, 22.0)
      wordsIn(".t6", 23.6)
      labelIn(".w6", 24.3, 0)

      // 26 – 30  Call to action, clicked; everything returns to a point.
      tl.fromTo(q(".cta"), { opacity: 0, y: 24, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(2)" }, 25.3)
      tl.set(q(".cursor"), { left: 1500, top: 1040 }, 25.6)
      tl.to(q(".cursor"), { opacity: 1, duration: 0.25 }, 25.7)
      cursorTo(CLICK_CTA, 25.8, 0.8)
      click(CLICK_CTA, 26.7)
      tl.to(q(".cta"), { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, 26.7)
      tl.to(q(".cursor"), { opacity: 0, duration: 0.25 }, 27.6)
      tl.to(q(".t6, .w6, .cta, .cc, .lk"), { opacity: 0, filter: "blur(10px)", duration: 0.5, ease: "power2.in" }, 28.7)
      morph(POINT, 28.8, 0.5, "power3.in")
      tl.set({}, {}, 30)

      if (reduce) {
        tl.pause(25.4)
        return
      }
      if (new URLSearchParams(window.location.search).get("debug") === "1") window.__reel = tl
      tl.pause(0)
      io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) tl.play()
        else tl.pause()
      })
      io.observe(box)
    }, stage)

    return () => {
      io?.disconnect()
      ctx.revert()
      ro.disconnect()
    }
  }, [])

  const headline = (size, color = INK) => ({
    fontSize: size,
    whiteSpace: "nowrap",
    fontFamily: "var(--font-display)",
    fontWeight: 600,
    letterSpacing: "-0.025em",
    lineHeight: 1.04,
    color,
    margin: 0,
  })
  const label = (color = TEAL_DEEP) => ({
    fontFamily: "var(--font-mono)",
    fontSize: 36,
    color,
    margin: "22px 0 0",
  })
  const blob = (left, top, size, rgb, a, blur) => ({
    position: "absolute",
    left,
    top,
    width: size,
    height: size,
    borderRadius: "50%",
    background: `radial-gradient(circle, rgba(${rgb},${a}), rgba(${rgb},0) 65%)`,
    filter: `blur(${blur}px)`,
  })
  const lightBase = "linear-gradient(160deg, #f7f9fc 0%, #eaf0f6 60%, #e3ebf3 100%)"

  return (
    <section id="motion" className="band">
      <div className="wrap">
        <h2 className="section-title">Motion graphics</h2>
        <p className="lede">
          A 30-second piece built in code with GSAP: one block becomes a contract, a wallet, an
          identity, and a model score, then joins the chain. It plays while it is on screen.
        </p>

        <div
          ref={boxRef}
          className="reel mt-10"
          style={{ background: "#eef2f7" }}
          role="img"
          aria-label="Animated piece: a block turns into a smart contract, a crypto wallet, a verified identity badge, a model score chart, and finally a chain of blocks with the name Faizaan Alam."
        >
          <div ref={stageRef} className="reel-stage" aria-hidden="true">
            {/* Light world. */}
            <div style={{ position: "absolute", inset: 0, background: lightBase }} />
            <div className="b1" style={blob(120, 80, 900, "15,157,138", 0.22, 40)} />
            <div className="b2" style={blob(1000, 300, 1000, "91,91,240", 0.16, 50)} />
            <div className="b3" style={blob(700, -200, 600, "95,224,204", 0.25, 40)} />

            {/* Dark data world: opens out of the badge. */}
            <div className="dark" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "radial-gradient(120% 90% at 50% 40%, #121a35 0%, #0b1020 60%, #070a15 100%)" }}>
              <div style={blob(180, 120, 900, "15,157,138", 0.55, 30)} />
              <div style={blob(1000, 300, 1000, "91,91,240", 0.5, 40)} />
              <div
                className="grain"
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0.16,
                  mixBlendMode: "overlay",
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
                }}
              />
            </div>

            {/* Light returns: grows out of the new block. */}
            <div className="light2" style={{ position: "absolute", inset: 0, background: lightBase }}>
              <div style={blob(300, 0, 900, "15,157,138", 0.2, 40)} />
              <div style={blob(1100, 380, 900, "91,91,240", 0.14, 50)} />
            </div>

            {/* World: everything the camera moves. */}
            <div className="world" style={{ position: "absolute", inset: 0, transformOrigin: `${C.x}px ${C.y}px` }}>
              <div className="glow" style={{ position: "absolute", left: C.x - 90, top: C.y - 90, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, #ffffff 0%, #5fe0cc 35%, rgba(15,157,138,0) 70%)" }} />

              <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <defs>
                  <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#5b5bf0" />
                    <stop offset="1" stopColor="#0f9d8a" />
                  </linearGradient>
                </defs>

                {CHAIN_X.slice(0, -1).map((x, i) => (
                  <line key={`lk${x}`} className="lk" x1={x} y1={CHAIN_Y(i) + 35} x2={CHAIN_X[i + 1]} y2={CHAIN_Y(i + 1) + 35} stroke="#5b5bf0" strokeWidth="6" strokeLinecap="round" strokeDasharray="240" />
                ))}
                {CHAIN_X.map((x, i) =>
                  i === 2 ? null : (
                    <g key={`cc${x}`} className="cc" stroke="rgba(14,23,38,0.14)" strokeWidth="2" strokeLinejoin="round">
                      <polygon points={cube(x, CHAIN_Y(i), 70).top} fill="#ffffff" />
                      <polygon points={cube(x, CHAIN_Y(i), 70).left} fill="#dfe5ee" />
                      <polygon points={cube(x, CHAIN_Y(i), 70).right} fill="#c3ccdb" />
                    </g>
                  ),
                )}

                <polygon className="f-left" />
                <polygon className="f-right" />
                <polygon className="f-top" />

                <g className="radar">
                  {[0.33, 0.66, 1].map((k) => (
                    <polygon key={k} points={pts(AXES.map((_, i) => radarPoint(i, RADAR.r * k)))} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
                  ))}
                  {AXES.map((a, i) => {
                    const [x, y] = radarPoint(i, RADAR.r)
                    return <line key={a} x1={RADAR.x} y1={RADAR.y} x2={x} y2={y} stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
                  })}
                  <polygon className="rdata" fill="rgba(15,157,138,0.45)" stroke="#5fe0cc" strokeWidth="5" strokeLinejoin="round" />
                </g>
              </svg>

              <div style={{ position: "absolute", left: 1120, top: 440 }}>
                {SOLIDITY.map((line) => (
                  <p key={line} className="code-line" style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 28, lineHeight: 1.6, color: "#2b3648", whiteSpace: "pre" }}>
                    {line}
                  </p>
                ))}
              </div>

              {SEEDS.map((w, i) => (
                <span key={w} className="seed" style={{ position: "absolute", left: SEED_POS[i][0], top: SEED_POS[i][1], padding: "10px 22px", borderRadius: 999, background: "#ffffff", border: "2px solid rgba(14,23,38,0.12)", boxShadow: "0 10px 24px -12px rgba(14,23,38,0.35)", fontFamily: "var(--font-mono)", fontSize: 32, color: INK }}>
                  {w}
                </span>
              ))}
              <div className="card-ui" style={{ position: "absolute", left: C.x - 270, top: C.y - 150, width: 540, color: "#fff" }}>
                <p style={{ margin: 0, fontSize: 38, fontFamily: "var(--font-display)", fontWeight: 600 }}>Wallet</p>
                <span className="gen" style={{ position: "absolute", left: 330, top: 248, padding: "10px 24px", borderRadius: 999, background: "#ffffff", color: INK, fontWeight: 600, fontSize: 28 }}>
                  Generate
                </span>
              </div>
              <p className="addr" style={{ position: "absolute", left: C.x - 270, top: C.y - 40, margin: 0, fontFamily: "var(--font-mono)", fontSize: 34, color: "#fff" }}>ETH 0x9f3c…41aa</p>
              <p className="addr" style={{ position: "absolute", left: C.x - 270, top: C.y + 20, margin: 0, fontFamily: "var(--font-mono)", fontSize: 34, color: "#fff" }}>SOL 7Gk2…pQ9s</p>

              <div className="badge-ui" style={{ position: "absolute", left: C.x - 160, top: C.y - 210, width: 320, textAlign: "center", color: "#fff" }}>
                <svg width="140" height="160" viewBox="0 0 100 114" style={{ display: "block", margin: "0 auto" }}>
                  <path d="M50 4 L92 20 V54 C92 82 72 102 50 110 C28 102 8 82 8 54 V20 Z" fill="rgba(255,255,255,0.14)" stroke="#fff" strokeWidth="5" />
                  <path d="M30 57 L45 72 L72 42" fill="none" stroke="#5fe0cc" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p style={{ margin: "26px 0 0", fontFamily: "var(--font-mono)", fontSize: 32 }}>did:anubandh</p>
                <span style={{ display: "inline-block", marginTop: 40, padding: "10px 30px", borderRadius: 999, background: "#ffffff", color: INK, fontWeight: 600, fontSize: 28 }}>Verify</span>
              </div>
              {["Signed", "Attested", "Verified"].map((s, i) => (
                <span key={s} className="stamp" style={{ position: "absolute", left: C.x + 230 + i * 30, top: C.y - 200 + i * 130, padding: "8px 26px", border: `5px solid ${TEAL_DEEP}`, borderRadius: 14, color: TEAL_DEEP, background: "rgba(255,255,255,0.7)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 44 }}>
                  {s}
                </span>
              ))}

              {AXES.map((a, i) => {
                const [x, y] = radarPoint(i, RADAR.r + 60)
                return (
                  <span key={a} className="r-label" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", fontSize: 34, color: "#dfe6ff", whiteSpace: "nowrap" }}>
                    {a}
                  </span>
                )
              })}
            </div>

            {/* Text and UI outside the camera rig so zoom never crops them. */}
            <div style={{ position: "absolute", left: 140, top: 790 }}>
              <Words className="t1" text="One block at a time" style={headline(120)} />
            </div>
            <div style={{ position: "absolute", left: 140, top: 100 }}>
              <Words className="t2" text="Contracts that enforce the rules" style={headline(92)} />
              <p className="w w2" style={label()}>ANUBANDH, Solidity on Foundry</p>
            </div>
            <div style={{ position: "absolute", right: 140, top: 130, textAlign: "right" }}>
              <Words className="t3" text="Keys from one phrase" style={headline(104)} />
              <p className="w w3" style={label()}>Ethereum and Solana wallet</p>
            </div>
            <div style={{ position: "absolute", left: 130, top: 330, width: 540 }}>
              <Words className="t4" text="Identity anyone can verify" style={{ ...headline(88), whiteSpace: "normal" }} />
              <p className="w w4" style={label()}>On-chain DIDs</p>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center" }}>
              <Words className="t5" text="Models you can explain" style={headline(96, "#ffffff")} />
              <p className="w w5" style={label("#9fe8dc")}>ModelJudge AI</p>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center" }}>
              <Words className="t6" text="Faizaan Alam" style={headline(140)} />
              <p className="w w6" style={{ ...label("#2b3648"), fontSize: 42 }}>Full-stack &amp; Web3 developer</p>
            </div>
            <span className="cta" style={{ position: "absolute", left: CLICK_CTA[0] - 170, top: CLICK_CTA[1] - 42, width: 340, height: 84, borderRadius: 999, background: INK, color: "#fff", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 32 }}>
              View my work
            </span>

            <div className="ripple" style={{ position: "absolute", width: 100, height: 100, borderRadius: "50%", border: "4px solid #0f9d8a" }} />
            <svg className="cursor" width="56" height="64" viewBox="0 0 28 32" style={{ position: "absolute", transformOrigin: "4px 3px", filter: "drop-shadow(0 6px 10px rgba(14,23,38,0.35))" }}>
              <path d="M3 2 L3 26 L9.5 20 L14 30 L18 28 L13.5 18.5 L22 18.5 Z" fill={INK} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}
