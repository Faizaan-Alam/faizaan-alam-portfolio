import { experience, leadership } from "../data/experience"

export default function Experience() {
  return (
    <section id="experience" className="band">
      <div className="wrap">
        <h2 className="section-title">Internships and campus roles.</h2>

        <ol className="mt-14">
          {experience.map((job) => (
            <li
              key={`${job.org}-${job.role}`}
              className="grid gap-4 border-t py-8 md:grid-cols-[14rem_1fr]"
              style={{ borderColor: "var(--line)" }}
            >
              <div>
                <p className="display text-4xl">{job.org}</p>
                <p className="mt-2 text-sm" style={{ color: job.duration === "Present" ? "var(--flood)" : "var(--mute)" }}>
                  {job.duration === "Present" ? "Current" : "Earlier"}, {job.type.toLowerCase()}
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold">{job.role}</h3>
                <p className="mt-2 max-w-[38rem]" style={{ color: "rgb(237 240 247 / 0.82)" }}>
                  {job.summary}
                </p>
                <ul className="mt-3 max-w-[38rem] list-disc space-y-1 pl-5 text-[0.95rem]" style={{ color: "var(--mute)" }}>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {job.technologies.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {job.technologies.map((tech) => (
                      <li key={tech} className="chip">
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <h3 className="display mt-16 text-5xl">Positions of responsibility</h3>
        <div className="mt-8 grid gap-x-12 md:grid-cols-2">
          {leadership.map((item) => (
            <article key={`${item.org}-${item.role}`} className="border-t py-6" style={{ borderColor: "var(--line)" }}>
              <h4 className="text-lg font-semibold">{item.role}</h4>
              <p style={{ color: "var(--mute)" }}>
                {item.org}
                {item.duration ? `, ${item.duration}` : ""}
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[0.95rem]" style={{ color: "rgb(237 240 247 / 0.8)" }}>
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
