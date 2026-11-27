import { education, personal } from "../data/personal"

export default function About() {
  return (
    <section id="about" className="band">
      <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="section-title">Code, copy, and the track.</h2>
          <figure className="mt-10 max-w-[15rem]">
            <img
              src={personal.photo}
              alt={personal.photoAlt}
              width="300"
              height="300"
              loading="lazy"
              className="aspect-square w-full object-cover"
              style={{ border: "1px solid var(--line-strong)", borderRadius: 2 }}
            />
          </figure>
        </div>

        <div>
          {personal.about.map((paragraph) => (
            <p key={paragraph} className="mb-5 max-w-[38rem]" style={{ color: "rgb(237 240 247 / 0.85)" }}>
              {paragraph}
            </p>
          ))}

          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t pt-8" style={{ borderColor: "var(--line)" }}>
            {personal.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-sm" style={{ color: "var(--mute)" }}>
                  {fact.label}
                </dt>
                <dd className="mt-1 font-semibold">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <h3 className="display mt-14 text-4xl">Education</h3>
          <ul className="mt-5">
            {education.map((item) => (
              <li key={item.title} className="border-t py-4" style={{ borderColor: "var(--line)" }}>
                <p className="font-semibold">{item.title}</p>
                <p className="text-[0.95rem]" style={{ color: "var(--mute)" }}>
                  {item.org}
                  {item.detail ? `, ${item.detail}` : ""}
                </p>
                <p className="mt-1 text-sm" style={{ color: "var(--flood)" }}>
                  {item.meta}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
