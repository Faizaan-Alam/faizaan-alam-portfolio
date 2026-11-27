import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { projects } from "../data/projects"

/**
 * Isometric chain of blocks. Each block is a featured project.
 * Blocks drop in one by one and the links draw between them.
 * Drag to turn the chain; hover a block to see its project; click to jump to it.
 */

const TEAL = new THREE.Color("#0f9d8a")
const INK = new THREE.Color("#0e1726")
const INDIGO = new THREE.Color("#5b5bf0")
const BLOCKS = projects.filter((p) => p.featured)
const STEP = BLOCKS.length > 7 ? 1.55 : 1.75

function blockPositions() {
  const n = BLOCKS.length
  return BLOCKS.map((_, i) => {
    const x = (i - (n - 1) / 2) * STEP
    const z = i % 2 === 0 ? 0.55 : -0.55
    return new THREE.Vector3(x, 0, z)
  })
}

function easeOutBack(t) {
  const c1 = 1.3
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

export default function ChainHero() {
  const mountRef = useRef(null)
  const [tip, setTip] = useState(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" })
    } catch {
      return undefined
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
    camera.position.set(12, 11, 12)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe5ee, 1.6))
    const sun = new THREE.DirectionalLight(0xffffff, 1.6)
    sun.position.set(-4, 10, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.left = -10
    sun.shadow.camera.right = 10
    sun.shadow.camera.top = 10
    sun.shadow.camera.bottom = -10
    sun.shadow.radius = 6
    scene.add(sun)

    const disposables = []
    const keep = (x) => (disposables.push(x), x)

    const floor = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(60, 60)),
      keep(new THREE.ShadowMaterial({ opacity: 0.1 })),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.62
    floor.receiveShadow = true
    scene.add(floor)

    const chain = new THREE.Group()
    scene.add(chain)

    const boxGeo = keep(new THREE.BoxGeometry(1.2, 1.2, 1.2))
    const edgeGeo = keep(new THREE.EdgesGeometry(boxGeo))
    const positions = blockPositions()
    const blocks = positions.map((pos, i) => {
      const latest = i === 0
      const mat = keep(
        new THREE.MeshStandardMaterial({
          color: latest ? TEAL : 0xffffff,
          roughness: 0.45,
          metalness: 0.05,
          emissive: TEAL,
          emissiveIntensity: 0,
        }),
      )
      const mesh = new THREE.Mesh(boxGeo, mat)
      mesh.castShadow = true
      const edges = new THREE.LineSegments(
        edgeGeo,
        keep(new THREE.LineBasicMaterial({ color: latest ? 0xffffff : INK, transparent: true, opacity: latest ? 0.6 : 0.22 })),
      )
      mesh.add(edges)
      mesh.position.copy(pos)
      mesh.userData = { index: i, project: BLOCKS[i], base: pos.clone(), hover: 0 }
      chain.add(mesh)
      return mesh
    })

    // Links between blocks: a thin rod plus a small node at each end.
    const rodGeo = keep(new THREE.CylinderGeometry(0.045, 0.045, 1, 12))
    rodGeo.translate(0, 0.5, 0)
    rodGeo.rotateZ(-Math.PI / 2) // extend along +x
    const rodMat = keep(new THREE.MeshStandardMaterial({ color: INDIGO, roughness: 0.4 }))
    const links = []
    for (let i = 0; i < positions.length - 1; i++) {
      const a = positions[i]
      const b = positions[i + 1]
      const dir = new THREE.Vector3().subVectors(b, a)
      const rod = new THREE.Mesh(rodGeo, rodMat)
      rod.position.copy(a)
      rod.rotation.y = -Math.atan2(dir.z, dir.x)
      rod.userData = { length: dir.length() }
      rod.scale.set(0.0001, 1, 1)
      rod.castShadow = true
      chain.add(rod)
      links.push(rod)
    }

    // Follow the page's colour theme: highlighted block, glow, and links.
    function applyTheme() {
      const cs = getComputedStyle(document.documentElement)
      const teal = cs.getPropertyValue("--teal").trim() || "#0f9d8a"
      const indigo = cs.getPropertyValue("--indigo").trim() || "#5b5bf0"
      blocks.forEach((b, i) => {
        if (i === 0) b.material.color.set(teal)
        b.material.emissive.set(teal)
      })
      rodMat.color.set(indigo)
    }
    applyTheme()
    const themeWatch = new MutationObserver(applyTheme)
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })

    function resize() {
      const w = mount.clientWidth
      const h = mount.clientHeight
      renderer.setSize(w, h, false)
      const aspect = w / h
      const wide = w >= 1024
      const viewH = wide ? 13 : 9
      camera.left = (-viewH * aspect) / 2
      camera.right = (viewH * aspect) / 2
      camera.top = viewH / 2
      camera.bottom = -viewH / 2
      camera.updateProjectionMatrix()
      // Shift the chain to the right half on wide screens (screen-right is (1,0,-1)).
      const d = wide ? viewH * aspect * 0.19 : 0
      chain.position.set(d / Math.SQRT2 - (wide ? 1.2 : 0), wide ? 0 : 0.4, -d / Math.SQRT2 - (wide ? 1.2 : 0))
      const fit = wide ? 1 : Math.min(1, (viewH * aspect) / 11)
      chain.scale.setScalar(fit)
    }

    // Interaction
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let hovered = null
    let drag = null
    let spin = 0
    let spinVel = 0

    function pick(e) {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(blocks, false)[0]
      return hit ? hit.object : null
    }

    function onMove(e) {
      if (drag) {
        const dx = e.clientX - drag.x
        drag.x = e.clientX
        drag.moved += Math.abs(dx)
        spin += dx * 0.006
        spinVel = dx * 0.006
        return
      }
      const hit = pick(e)
      if (hit !== hovered) {
        hovered = hit
        renderer.domElement.style.cursor = hit ? "pointer" : ""
      }
      if (hit) {
        const r = mount.getBoundingClientRect()
        setTip({ x: e.clientX - r.left, y: e.clientY - r.top, title: hit.userData.project.title })
      } else {
        setTip(null)
      }
    }
    function onDown(e) {
      drag = { x: e.clientX, moved: 0 }
      renderer.domElement.setPointerCapture(e.pointerId)
    }
    function onUp(e) {
      const wasClick = drag && drag.moved < 4
      drag = null
      if (wasClick) {
        const hit = pick(e)
        if (hit) {
          document
            .getElementById(`project-${hit.userData.project.id}`)
            ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" })
        }
      }
    }
    function onLeave() {
      hovered = null
      setTip(null)
    }

    const el = renderer.domElement
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerdown", onDown)
    el.addEventListener("pointerup", onUp)
    el.addEventListener("pointerleave", onLeave)
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mount)

    // Animation: deterministic in elapsed time since mount.
    const start = performance.now()
    const DROP = 0.7
    const STAGGER = 0.22
    let raf = 0
    let visible = true

    function frame(now) {
      const t = reduce ? 99 : (now - start) / 1000

      blocks.forEach((b, i) => {
        const local = Math.min(1, Math.max(0, (t - 0.2 - i * STAGGER) / DROP))
        const y = (1 - easeOutBack(local)) * 5
        b.visible = local > 0
        b.position.y = b.userData.base.y + y
        const target = b === hovered ? 1 : 0
        b.userData.hover += (target - b.userData.hover) * 0.15
        b.position.y += b.userData.hover * 0.25
        b.material.emissiveIntensity = b.userData.hover * 0.35
      })
      links.forEach((rod, i) => {
        const after = 0.2 + (i + 1) * STAGGER + DROP * 0.8
        const k = Math.min(1, Math.max(0, (t - after) / 0.35))
        rod.scale.x = Math.max(0.0001, k * rod.userData.length)
      })

      if (!drag) {
        spin += spinVel
        spinVel *= 0.93
      }
      const sway = reduce ? 0 : Math.sin(t * 0.35) * 0.12
      chain.rotation.y = sway + spin

      renderer.render(scene, camera)
      if (visible) raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(frame)
    })
    io.observe(mount)

    return () => {
      cancelAnimationFrame(raf)
      themeWatch.disconnect()
      io.disconnect()
      ro.disconnect()
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerdown", onDown)
      el.removeEventListener("pointerup", onUp)
      el.removeEventListener("pointerleave", onLeave)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      el.remove()
    }
  }, [])

  return (
    <div ref={mountRef} className="hero-canvas" aria-hidden="true">
      {tip ? (
        <div className="block-tip" style={{ left: tip.x, top: tip.y }}>
          {tip.title}
        </div>
      ) : null}
    </div>
  )
}
