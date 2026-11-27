import gsap from "gsap"
import { useEffect, useRef } from "react"

/**
 * A 30-second motion piece on a 1920x1080 stage, scaled to fit.
 * One block is the subject the whole way through: it becomes a contract,
 * a wallet, an identity badge, a model score, and finally a chain.
 * Everything is driven by one GSAP timeline (no clocks, no randomness),
 * so it can be scrubbed and loops cleanly.
 */

const C = { x: 960, y: 560 }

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

const POINT = cube(C.x, C.y, 0.01)
const CUBE = cube(C.x, C.y, 170)
const CARD = slab(C.x, C.y, 600, 360, 28)
const EDGE = slab(C.x, C.y, 8, 360, 28)
const BADGE = slab(C.x, C.y, 380, 500, 28)
const SMALL = cube(520, 600, 100)
const CHAIN_X = [360, 600, 840, 1080, 1320, 1560]
const CHAIN_Y = (i) => (i % 2 === 0 ? 470 : 420)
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
const RADAR = { x: 1260, y: 580, r: 230 }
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

const textIn = { opacity: 0, filter: "blur(18px)" }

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

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(stage)
      const faces = { top: q(".f-top")[0], left: q(".f-left")[0], right: q(".f-right")[0] }
      const morph = (shape, dur, ease = "power3.inOut") => ({
        targets: [faces.top, faces.left, faces.right],
        vars: [shape.top, shape.left, shape.right],
        dur,
        ease,
      })
      const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power3.out" } })
      const doMorph = (m, at) => {
        m.targets.forEach((t, i) => tl.to(t, { attr: { points: m.vars[i] }, duration: m.dur, ease: m.ease }, at))
      }
      const sayIn = (sel, at, from = { x: -80 }) =>
        tl.fromTo(sel, { ...textIn, ...from }, { opacity: 1, filter: "blur(0px)", x: 0, y: 0, duration: 0.9 }, at)
      const sayOut = (sel, at, to = { x: 60 }) =>
        tl.to(sel, { opacity: 0, filter: "blur(14px)", ...to, duration: 0.45, ease: "power2.in" }, at)

      // Initial state
      gsap.set([faces.top, faces.left, faces.right], { attr: { points: POINT.top } })
      gsap.set(faces.left, { attr: { points: POINT.left } })
      gsap.set(faces.right, { attr: { points: POINT.right } })
      gsap.set(q(".t, .w, .code-line, .seed, .card-ui, .badge-ui, .stamp, .radar, .r-label, .cc, .lk, .glow"), { opacity: 0 })
      gsap.set(q(".world"), { scale: 1, x: 0, y: 0, rotation: 0 })
      gsap.set(q(".lk"), { strokeDashoffset: 240 })
      gsap.set(q(".rdata"), { attr: { points: RADAR_ZERO } })

      // Background drift: long tweens across the whole loop (deterministic).
      tl.to(q(".b1"), { x: 380, y: 160, duration: 15, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0)
      tl.to(q(".b2"), { x: -420, y: -120, duration: 10, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0)
      tl.to(q(".b3"), { x: 260, y: -220, scale: 1.25, duration: 7.5, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0)
      tl.fromTo(q(".grain"), { backgroundPosition: "0px 0px" }, { backgroundPosition: "-900px 600px", duration: 30, ease: "steps(90)" }, 0)

      // 0 – 3.5  A point of light becomes the block.
      tl.fromTo(q(".glow"), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.8 }, 0.1)
      tl.to(q(".glow"), { scale: 2.6, opacity: 0, duration: 0.9, ease: "power2.in" }, 0.9)
      doMorph(morph(CUBE, 1.0, "back.out(1.6)"), 1.1)
      sayIn(q(".t1"), 1.6, { x: -120 })
      sayOut(q(".t1"), 3.3, { x: -90 })

      // 3.5 – 8.5  Push in: the block writes a contract.
      tl.to(q(".world"), { scale: 1.18, x: -150, y: 40, duration: 1.4, ease: "power2.inOut" }, 3.4)
      q(".code-line").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, x: -140, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.55 }, 4.3 + i * 0.32)
      })
      sayIn(q(".t2"), 4.0, { y: -60 })
      sayIn(q(".w2"), 4.6, { x: -40 })
      tl.to(q(".code-line"), { opacity: 0, x: 120, filter: "blur(12px)", duration: 0.4, stagger: 0.05, ease: "power2.in" }, 8.0)
      sayOut(q(".t2, .w2"), 8.1, { y: 40 })

      // 8.5 – 13.5  Whip: the block becomes a wallet card; seed words pour in.
      tl.to(q(".world"), { scale: 1, x: 0, y: 0, rotation: -6, duration: 0.45, ease: "power3.in" }, 8.4)
      tl.to(q(".world"), { rotation: 0, duration: 0.6, ease: "power3.out" }, 8.85)
      tl.to(q(".world"), { filter: "blur(6px)", duration: 0.2 }, 8.55)
      tl.to(q(".world"), { filter: "blur(0px)", duration: 0.3 }, 8.8)
      doMorph(morph(CARD, 0.8), 8.6)
      tl.to(faces.left, { attr: { fill: "url(#cardGrad)" }, duration: 0.01 }, 8.95)
      q(".seed").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 9.3 + i * 0.06)
        tl.to(el, { left: C.x - 60, top: C.y - 24, scale: 0.1, opacity: 0, duration: 0.7, ease: "power3.in" }, 10.6 + i * 0.05)
      })
      tl.fromTo(q(".card-ui"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, 11.6)
      sayIn(q(".t3"), 9.6, { x: 120 })
      sayIn(q(".w3"), 10.1, { x: 80 })
      sayOut(q(".t3, .w3"), 13.1, { x: 90 })
      tl.to(q(".card-ui"), { opacity: 0, duration: 0.25 }, 13.2)

      // 13.5 – 18.5  The card flips into an identity badge; attestations stamp it.
      doMorph(morph(EDGE, 0.35, "power2.in"), 13.4)
      doMorph(morph(BADGE, 0.45, "power2.out"), 13.75)
      tl.to(q(".b1"), { background: "radial-gradient(circle, rgba(91,91,240,0.75), rgba(91,91,240,0) 65%)", duration: 0.6 }, 13.6)
      tl.fromTo(q(".badge-ui"), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }, 14.2)
      q(".stamp").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, scale: 2.2, rotation: -18 + i * 9 }, { opacity: 1, scale: 1, rotation: -8 + i * 6, duration: 0.35, ease: "back.out(2.4)" }, 15.2 + i * 0.45)
      })
      tl.to(q(".world"), { scale: 1.12, duration: 3.5, ease: "sine.inOut" }, 14.0)
      sayIn(q(".t4"), 14.4, { x: -120 })
      sayIn(q(".w4"), 14.9, { x: -60 })
      sayOut(q(".t4, .w4"), 18.0, { x: -80 })
      tl.to(q(".badge-ui, .stamp"), { opacity: 0, scale: 0.8, duration: 0.3, ease: "power2.in" }, 18.1)

      // 18.5 – 23.5  The badge folds back into a block; a model score draws itself.
      tl.to(q(".world"), { scale: 1, duration: 0.6, ease: "power2.inOut" }, 18.2)
      doMorph(morph(SMALL, 0.7), 18.3)
      tl.to(faces.left, { attr: { fill: "#0f9d8a" }, duration: 0.3 }, 18.5)
      tl.to(q(".b1"), { background: "radial-gradient(circle, rgba(15,157,138,0.7), rgba(15,157,138,0) 65%)", duration: 0.6 }, 18.6)
      tl.fromTo(q(".radar"), { opacity: 0, scale: 0.7, transformOrigin: `${RADAR.x}px ${RADAR.y}px` }, { opacity: 1, scale: 1, duration: 0.6 }, 18.9)
      tl.to(q(".rdata"), { attr: { points: RADAR_DATA }, duration: 1.6, ease: "elastic.out(1, 0.6)" }, 19.4)
      tl.fromTo(q(".r-label"), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.12 }, 19.6)
      sayIn(q(".t5"), 19.2, { y: -60 })
      sayIn(q(".w5"), 19.8, { y: -30 })
      sayOut(q(".t5, .w5"), 23.0, { y: -40 })
      tl.to(q(".radar, .r-label"), { opacity: 0, scale: 0.9, duration: 0.35, ease: "power2.in" }, 23.1)

      // 23.5 – 30  Pull out: the block joins a chain and the name lands.
      doMorph(morph(LINK, 0.7), 23.4)
      q(".cc").forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.5)" }, 23.9 + i * 0.2)
      })
      tl.to(q(".lk"), { opacity: 1, duration: 0.01 }, 24.4)
      tl.to(q(".lk"), { strokeDashoffset: 0, duration: 0.5, stagger: 0.18, ease: "power2.out" }, 24.5)
      tl.fromTo(q(".world"), { scale: 1.1 }, { scale: 0.96, duration: 5, ease: "sine.inOut" }, 23.6)
      sayIn(q(".t6"), 25.6, { y: 50 })
      sayIn(q(".w6"), 26.2, { y: 30 })

      // Clear the stage for the loop.
      tl.to(q(".t6, .w6, .cc, .lk"), { opacity: 0, filter: "blur(10px)", duration: 0.5, ease: "power2.in" }, 29.2)
      doMorph(morph(POINT, 0.5, "power3.in"), 29.3)
      tl.set({}, {}, 30)

      if (reduce) {
        tl.pause(28)
        return
      }
      const debug = new URLSearchParams(window.location.search).get("debug") === "1"
      if (debug) window.__reel = tl
      tl.pause(0)
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) tl.play()
        else tl.pause()
      })
      io.observe(box)
      return () => io.disconnect()
    }, stage)

    return () => {
      ctx.revert()
      ro.disconnect()
    }
  }, [])

  const headline = (size) => ({
    fontSize: size,
    whiteSpace: "nowrap",
    fontFamily: "var(--font-display)",
    fontWeight: 600,
    letterSpacing: "-0.025em",
    lineHeight: 1.02,
    color: "#fff",
    textShadow: "0 2px 18px rgba(11,16,32,0.55)",
    margin: 0,
  })
  const label = {
    fontFamily: "var(--font-mono)",
    fontSize: 36,
    color: "#9fe8dc",
    margin: "22px 0 0",
  }

  return (
    <section id="motion" className="band">
      <div className="wrap">
        <h2 className="section-title">Motion graphics</h2>
        <p className="lede">
          A 30-second piece built in code with GSAP: one block becomes a contract, a wallet, an
          identity, and a model score, then joins the chain. It plays while it is on screen.
        </p>

        <div ref={boxRef} className="reel mt-10" role="img" aria-label="Animated piece: a block turns into a smart contract, a crypto wallet, a verified identity badge, a model score chart, and finally a chain of blocks with the name Faizaan Alam.">
          <div ref={stageRef} className="reel-stage" aria-hidden="true">
            {/* Background: deep base, three drifting light blobs, live grain. */}
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 90% at 50% 40%, #121a35 0%, #0b1020 60%, #070a15 100%)" }} />
            <div className="b1" style={{ position: "absolute", left: 120, top: 80, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(15,157,138,0.7), rgba(15,157,138,0) 65%)", filter: "blur(30px)" }} />
            <div className="b2" style={{ position: "absolute", left: 1000, top: 300, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(91,91,240,0.55), rgba(91,91,240,0) 65%)", filter: "blur(40px)" }} />
            <div className="b3" style={{ position: "absolute", left: 700, top: -200, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(159,232,220,0.35), rgba(159,232,220,0) 65%)", filter: "blur(30px)" }} />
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

            {/* World: everything the camera moves. */}
            <div className="world" style={{ position: "absolute", inset: 0, transformOrigin: `${C.x}px ${C.y}px` }}>
              <div className="glow" style={{ position: "absolute", left: C.x - 90, top: C.y - 90, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, #ffffff 0%, #9fe8dc 30%, rgba(15,157,138,0) 70%)" }} />

              <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <defs>
                  <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#5b5bf0" />
                    <stop offset="1" stopColor="#0f9d8a" />
                  </linearGradient>
                </defs>

                {/* Links and chain blocks (scene 6). */}
                {CHAIN_X.slice(0, -1).map((x, i) => (
                  <line key={`lk${x}`} className="lk" x1={x} y1={CHAIN_Y(i) + 35} x2={CHAIN_X[i + 1]} y2={CHAIN_Y(i + 1) + 35} stroke="#9fe8dc" strokeWidth="6" strokeLinecap="round" strokeDasharray="240" />
                ))}
                {CHAIN_X.map((x, i) =>
                  i === 2 ? null : (
                    <g key={`cc${x}`} className="cc">
                      <polygon points={cube(x, CHAIN_Y(i), 70).top} fill="#e9fbf8" />
                      <polygon points={cube(x, CHAIN_Y(i), 70).left} fill="#c9d3ea" />
                      <polygon points={cube(x, CHAIN_Y(i), 70).right} fill="#9aa8c9" />
                    </g>
                  ),
                )}

                {/* The hero block. */}
                <polygon className="f-left" fill="#0f9d8a" />
                <polygon className="f-right" fill="#0a6b60" />
                <polygon className="f-top" fill="#5fe0cc" />

                {/* Radar (scene 5). */}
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

              {/* Scene 2: contract lines stream out of the block. */}
              <div style={{ position: "absolute", left: 1120, top: 440 }}>
                {SOLIDITY.map((line) => (
                  <p key={line} className="code-line" style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 28, lineHeight: 1.6, color: "#dfe6ff", whiteSpace: "pre" }}>
                    {line}
                  </p>
                ))}
              </div>

              {/* Scene 3: seed words and wallet card face. */}
              {SEEDS.map((w, i) => (
                <span key={w} className="seed" style={{ position: "absolute", left: SEED_POS[i][0], top: SEED_POS[i][1], padding: "10px 22px", borderRadius: 999, background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.3)", fontFamily: "var(--font-mono)", fontSize: 34, color: "#fff" }}>
                  {w}
                </span>
              ))}
              <div className="card-ui" style={{ position: "absolute", left: C.x - 270, top: C.y - 150, width: 540, fontFamily: "var(--font-mono)", color: "#fff" }}>
                <p style={{ margin: 0, fontSize: 38, fontFamily: "var(--font-display)", fontWeight: 600 }}>Wallet</p>
                <p style={{ margin: "70px 0 0", fontSize: 34 }}>ETH 0x9f3c…41aa</p>
                <p style={{ margin: "14px 0 0", fontSize: 34 }}>SOL 7Gk2…pQ9s</p>
              </div>

              {/* Scene 4: identity badge face and attestation stamps. */}
              <div className="badge-ui" style={{ position: "absolute", left: C.x - 160, top: C.y - 210, width: 320, textAlign: "center", color: "#fff" }}>
                <svg width="150" height="170" viewBox="0 0 100 114" style={{ display: "block", margin: "0 auto" }}>
                  <path d="M50 4 L92 20 V54 C92 82 72 102 50 110 C28 102 8 82 8 54 V20 Z" fill="rgba(255,255,255,0.14)" stroke="#fff" strokeWidth="5" />
                  <path d="M30 57 L45 72 L72 42" fill="none" stroke="#5fe0cc" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p style={{ margin: "34px 0 0", fontFamily: "var(--font-mono)", fontSize: 34 }}>did:anubandh</p>
              </div>
              {["Signed", "Attested", "Verified"].map((s, i) => (
                <span key={s} className="stamp" style={{ position: "absolute", left: C.x + 230 + i * 30, top: C.y - 200 + i * 130, padding: "8px 26px", border: "5px solid #5fe0cc", borderRadius: 14, color: "#5fe0cc", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 44 }}>
                  {s}
                </span>
              ))}

              {/* Scene 5 labels. */}
              {AXES.map((a, i) => {
                const [x, y] = radarPoint(i, RADAR.r + 60)
                return (
                  <span key={a} className="r-label" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", fontSize: 34, color: "#dfe6ff", whiteSpace: "nowrap" }}>
                    {a}
                  </span>
                )
              })}
            </div>

            {/* Text sits outside the camera rig so zoom never crops it. */}
            <div style={{ position: "absolute", left: 140, top: 790 }}>
              <p className="t t1" style={headline(120)}>One block at a time</p>
            </div>
            <div style={{ position: "absolute", left: 140, top: 100 }}>
              <p className="t t2" style={headline(92)}>Contracts that enforce the rules</p>
              <p className="w w2" style={label}>ANUBANDH, Solidity on Foundry</p>
            </div>
            <div style={{ position: "absolute", right: 140, top: 130, textAlign: "right" }}>
              <p className="t t3" style={headline(104)}>Keys from one phrase</p>
              <p className="w w3" style={label}>Ethereum and Solana wallet</p>
            </div>
            <div style={{ position: "absolute", left: 130, top: 330, width: 520 }}>
              <p className="t t4" style={{ ...headline(88), whiteSpace: "normal" }}>Identity anyone can verify</p>
              <p className="w w4" style={label}>On-chain DIDs</p>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center" }}>
              <p className="t t5" style={headline(96)}>Models you can explain</p>
              <p className="w w5" style={label}>ModelJudge AI</p>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center" }}>
              <p className="t t6" style={headline(150)}>Faizaan Alam</p>
              <p className="w w6" style={{ ...label, fontSize: 44, color: "#dfe6ff" }}>Full-stack &amp; Web3 developer</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
