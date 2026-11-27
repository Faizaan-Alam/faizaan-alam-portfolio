import { useState } from "react"
import { projects } from "../data/projects"

function tilt(e) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const inner = e.currentTarget.firstElementChild
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  inner.style.transform = `rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`
}

function untilt(e) {
  e.currentTarget.firstElementChild.style.transform = ""
}

function Project({ project }) {
  return (
    <article className="project" id={`project-${project.id}`}>
      <div className="project-cover" onPointerMove={tilt} onPointerLeave={untilt}>
        <div className="project-cover-inner">
          {project.image ? (
            <img src={project.image} alt="" loading="lazy" />
          ) : (
            <div className="cover-fallback" aria-hidden="true">
              {project.title}
            </div>
          )}
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
          {project.tag}
        </p>
        <h3 className="display mt-2 text-5xl sm:text-6xl">{project.title}</h3>
        <p className="mt-4 max-w-[38rem]" style={{ color: "var(--ink-soft)" }}>
          {project.description}
        </p>
        {project.highlights.length > 0 ? (
          <ul className="mt-3 max-w-[38rem] list-disc space-y-1 pl-5 text-[0.95rem]" style={{ color: "var(--mute)" }}>
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <li key={tech} className="chip">
              {tech}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          {project.live ? (
            <a href={project.live} className="btn-run" target="_blank" rel="noopener noreferrer">
              Open live site
            </a>
          ) : null}
          {project.github ? (
            <a href={project.github} className="btn-line" target="_blank" rel="noopener noreferrer">
              View code
            </a>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  const [showAll, setShowAll] = useState(false)
  const featured = projects.filter((p) => p.featured)
  const extra = projects.filter((p) => !p.featured)

  return (
    <section id="projects" className="band-white">
      <div className="wrap">
        <h2 className="section-title">Things I have shipped.</h2>
        <p className="lede">
          Live links appear only where a public URL exists. Talksy is on my resume, but its repository
          is private.
        </p>

        <div className="mt-12">
          {featured.map((project) => (
            <Project key={project.id} project={project} />
          ))}
        </div>

        {extra.length > 0 ? (
          <div className="border-t pt-10" style={{ borderColor: "var(--line)" }}>
            <button
              type="button"
              className="btn-line"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              aria-controls="more-projects"
            >
              {showAll ? "Hide smaller projects" : `Show ${extra.length} smaller projects`}
            </button>
            {showAll ? (
              <ul id="more-projects" className="mt-8 grid gap-x-12 md:grid-cols-2">
                {extra.map((p) => (
                  <li key={p.id} className="border-t py-6" style={{ borderColor: "var(--line)" }}>
                    <p className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
                      {p.tag}
                    </p>
                    <h3 className="display mt-1 text-3xl">{p.title}</h3>
                    <p className="mt-2 text-[0.95rem]" style={{ color: "var(--mute)" }}>
                      {p.description}
                    </p>
                    <div className="mt-3 flex gap-5 text-[0.95rem] font-semibold">
                      {p.live ? (
                        <a href={p.live} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          Live site
                        </a>
                      ) : null}
                      {p.github ? (
                        <a href={p.github} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          Code
                        </a>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
