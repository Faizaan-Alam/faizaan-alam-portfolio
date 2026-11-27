import { useEffect, useRef } from "react"
import * as THREE from "three"

/**
 * Night-stadium 100m track rendered with three.js.
 * The canvas is fixed behind the page. Scrolling the document moves the
 * camera from the start line (0m) to the finish line (100m).
 */

const LANE = 1.22
const LANES = 8
const WIDTH = LANE * LANES
const NIGHT = 0x0c1328
const CHALK = 0xedf0f7

function noiseTexture() {
  const size = 256
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "#2c50bd"
  ctx.fillRect(0, 0, size, size)
  const img = ctx.getImageData(0, 0, size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 38
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 40)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function glowTexture() {
  const size = 128
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, "rgba(255,244,214,1)")
  g.addColorStop(0.18, "rgba(255,220,130,0.55)")
  g.addColorStop(1, "rgba(255,212,92,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function textTexture(text, { size = 256, font = "700 180px 'Big Shoulders Display', sans-serif", color = "#edf0f7" } = {}) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = color
  ctx.font = font
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(text, size / 2, size / 2 + 8)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function buildScene(scene) {
  const disposables = []
  const keep = (x) => {
    disposables.push(x)
    return x
  }

  scene.background = new THREE.Color(NIGHT)
  scene.fog = new THREE.Fog(NIGHT, 14, 70)

  scene.add(new THREE.HemisphereLight(0x8ea4e8, 0x0c1328, 0.9))

  // Ground beyond the track.
  const ground = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(400, 400)),
    keep(new THREE.MeshLambertMaterial({ color: 0x0f1a2e })),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.02, -60)
  scene.add(ground)

  // Track surface.
  const trackTex = keep(noiseTexture())
  const track = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(WIDTH + 0.6, 150)),
    keep(new THREE.MeshLambertMaterial({ map: trackTex })),
  )
  track.rotation.x = -Math.PI / 2
  track.position.set(0, 0, -60)
  scene.add(track)

  const chalk = keep(new THREE.MeshBasicMaterial({ color: CHALK }))
  const chalkFaint = keep(
    new THREE.MeshBasicMaterial({ color: CHALK, transparent: true, opacity: 0.35 }),
  )

  // Lane lines.
  const laneGeo = keep(new THREE.PlaneGeometry(0.05, 150))
  for (let i = 0; i <= LANES; i++) {
    const line = new THREE.Mesh(laneGeo, chalk)
    line.rotation.x = -Math.PI / 2
    line.position.set(-WIDTH / 2 + i * LANE, 0.002, -60)
    scene.add(line)
  }

  // Start, finish, and 10m marks.
  const crossGeo = keep(new THREE.PlaneGeometry(WIDTH, 0.05))
  const thickGeo = keep(new THREE.PlaneGeometry(WIDTH, 0.12))
  for (let m = 0; m <= 100; m += 10) {
    const isEnd = m === 0 || m === 100
    const mark = new THREE.Mesh(isEnd ? thickGeo : crossGeo, isEnd ? chalk : chalkFaint)
    mark.rotation.x = -Math.PI / 2
    mark.position.set(0, 0.003, -m)
    scene.add(mark)
  }

  // Lane numbers behind the start line and before the finish.
  for (let i = 0; i < LANES; i++) {
    const tex = keep(textTexture(String(i + 1)))
    const mat = keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }))
    const geo = keep(new THREE.PlaneGeometry(0.9, 0.9))
    const x = -WIDTH / 2 + LANE / 2 + i * LANE
    const start = new THREE.Mesh(geo, mat)
    start.rotation.x = -Math.PI / 2
    start.position.set(x, 0.004, 1.1)
    scene.add(start)
    const finish = new THREE.Mesh(geo, mat)
    finish.rotation.x = -Math.PI / 2
    finish.position.set(x, 0.004, -101.2)
    scene.add(finish)
  }

  // Finish post.
  const postMat = keep(new THREE.MeshLambertMaterial({ color: 0xd8dce8 }))
  const postGeo = keep(new THREE.BoxGeometry(0.08, 2.4, 0.08))
  ;[-WIDTH / 2 - 0.6, WIDTH / 2 + 0.6].forEach((x) => {
    const post = new THREE.Mesh(postGeo, postMat)
    post.position.set(x, 1.2, -100)
    scene.add(post)
  })

  // Floodlight towers.
  const glow = keep(glowTexture())
  const glowMat = keep(
    new THREE.SpriteMaterial({
      map: glow,
      color: 0xffffff,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fog: false,
    }),
  )
  const mastMat = keep(new THREE.MeshLambertMaterial({ color: 0x1d2a4d }))
  const mastGeo = keep(new THREE.CylinderGeometry(0.12, 0.2, 16, 6))
  const headGeo = keep(new THREE.BoxGeometry(2.6, 1.4, 0.3))
  const headMat = keep(new THREE.MeshBasicMaterial({ color: 0xfff1c4 }))
  const towers = [-6, -38, -70, -102]
  towers.forEach((z) => {
    ;[-1, 1].forEach((side) => {
      const x = side * (WIDTH / 2 + 9)
      const mast = new THREE.Mesh(mastGeo, mastMat)
      mast.position.set(x, 8, z)
      scene.add(mast)
      const head = new THREE.Mesh(headGeo, headMat)
      head.position.set(x, 16.4, z)
      head.lookAt(0, 0, z - 8)
      scene.add(head)
      const sprite = new THREE.Sprite(glowMat)
      sprite.scale.set(9, 9, 1)
      sprite.position.set(x, 16.4, z + 0.3)
      scene.add(sprite)
      const light = new THREE.PointLight(0xffe3a3, 26, 40, 1.6)
      light.position.set(x * 0.7, 12, z - 6)
      scene.add(light)
    })
  })

  // Distant stand silhouette.
  const standMat = keep(new THREE.MeshLambertMaterial({ color: 0x141f3d }))
  ;[-1, 1].forEach((side) => {
    const stand = new THREE.Mesh(keep(new THREE.BoxGeometry(6, 5, 150)), standMat)
    stand.position.set(side * (WIDTH / 2 + 15), 2.5, -60)
    stand.rotation.z = side * 0.35
    scene.add(stand)
  })

  return () => disposables.forEach((d) => d.dispose())
}

export default function Track3D() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    let cleanup = () => {}
    let cancelled = false
    const fontReady = document.fonts
      ? Promise.race([
          document.fonts.load("700 180px 'Big Shoulders Display'"),
          new Promise((r) => setTimeout(r, 1500)),
        ]).catch(() => {})
      : Promise.resolve()
    fontReady.then(() => {
      if (!cancelled) cleanup = start(mount)
    })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [])

  return <div ref={mountRef} className="track-canvas" aria-hidden="true" />
}

function start(mount) {
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" })
    } catch {
      mount.classList.add("track-fallback")
      return () => {}
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const dispose = buildScene(scene)
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 200)
    const laneX = -WIDTH / 2 + LANE * 3.5 // lane 4

    const state = {
      z: 4,
      targetZ: 4,
      y: reduce ? 1.15 : 0.32,
      targetY: 1.15,
      lookDrop: reduce ? 0 : 0.6,
      mx: 0,
      tmx: 0,
    }

    function resize() {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.fov = w < 700 ? 70 : 58
      camera.updateProjectionMatrix()
    }

    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      state.targetZ = 4 - p * 106
    }

    function onPointer(e) {
      if (reduce) return
      state.tmx = (e.clientX / window.innerWidth - 0.5) * 0.6
    }

    resize()
    onScroll()
    window.addEventListener("resize", resize)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointermove", onPointer, { passive: true })

    let frame = 0
    let raf = 0
    const ease = reduce ? 1 : 0.08

    function tick() {
      frame++
      // Intro: rise out of the blocks.
      state.y += (state.targetY - state.y) * (reduce ? 1 : 0.025)
      state.lookDrop += (0 - state.lookDrop) * (reduce ? 1 : 0.02)
      state.z += (state.targetZ - state.z) * ease
      state.mx += (state.tmx - state.mx) * 0.05

      camera.position.set(laneX + state.mx, state.y, state.z)
      camera.lookAt(laneX + state.mx * 0.4, 0.9 - state.lookDrop, state.z - 20)

      const moving =
        Math.abs(state.targetZ - state.z) > 0.002 ||
        Math.abs(state.targetY - state.y) > 0.002 ||
        Math.abs(state.tmx - state.mx) > 0.001 ||
        frame < 3
      if (moving) renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointermove", onPointer)
      dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
}
