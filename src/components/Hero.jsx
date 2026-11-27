import { lazy, Suspense } from "react"
import { personal } from "../data/personal"

const ChainHero = lazy(() => import("./ChainHero"))

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col lg:flex-row lg:items-center">
      <div className="relative mt-16 h-[44svh] w-full lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <Suspense fallback={null}>
          <ChainHero />
        </Suspense>
      </div>

      <div className="pointer-events-none relative mx-auto w-full max-w-[76rem] px-[var(--gutter)] pb-16 lg:pt-24">
        <div className="pointer-events-auto max-w-[34rem]">
          <p className="hash">Full-stack &amp; Web3 developer, New Delhi</p>
          <h1 className="display mt-4 text-[clamp(3rem,7vw,5.5rem)]">{personal.name}</h1>
          <p className="mt-6 text-xl leading-snug" style={{ color: "var(--ink-soft)" }}>
            I build dApps, on-chain identity systems, and the web apps around them. B.Tech CSE
            (AI/ML) at GGSIPU.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="btn-run">
              See my projects
            </a>
            <a href={personal.resumePath} className="btn-line" target="_blank" rel="noopener noreferrer">
              Open resume
            </a>
            <a href={personal.github} className="btn-line" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
          <p className="mt-8 text-sm" style={{ color: "var(--mute)" }}>
            Each block on the chain is a project. Hover to read it, click to jump to it, drag to turn
            the chain.
          </p>
        </div>
      </div>
    </section>
  )
}
