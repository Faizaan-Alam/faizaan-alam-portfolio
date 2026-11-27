import { personal } from "../data/personal"

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-end">
      <div className="hero-scrim" aria-hidden="true" />
      <div className="hero-in relative mx-auto w-full max-w-[76rem] px-[var(--gutter)] pt-28 pb-16 lg:pr-[calc(var(--gutter)+4.5rem)]">
        <h1 className="hero-name">
          <span>{personal.firstName}</span>
          <span className="outline">{personal.lastName}</span>
        </h1>
        <p className="mt-8 max-w-xl text-xl leading-snug sm:text-2xl">
          Full-stack developer, writer and 100m sprinter. B.Tech CSE (AI/ML) at GGSIPU, New Delhi.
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
        <p className="mt-10 max-w-md text-sm" style={{ color: "var(--mute)" }}>
          Scroll to run the 100m. {personal.availability}
        </p>
      </div>
    </section>
  )
}
