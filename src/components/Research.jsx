import { research } from "../data/research"

export default function Research() {
  return (
    <section id="research" className="band-white">
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="section-title">Research.</h2>
        <article>
          <h3 className="display text-2xl sm:text-3xl">{research.title}</h3>
          <p className="mt-3 text-sm font-semibold" style={{ color: "var(--accent)" }}>
            {research.status}
          </p>
          <p className="mt-4 max-w-[38rem]" style={{ color: "var(--ink-soft)" }}>
            {research.summary}
          </p>
          <ul className="mt-4 max-w-[38rem] list-disc space-y-2 pl-5" style={{ color: "var(--mute)" }}>
            {research.findings.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}
