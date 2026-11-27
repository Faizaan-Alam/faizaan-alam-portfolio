import { sports } from "../data/sports"

export default function Sports() {
  return (
    <section id="sports" className="band">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
        <div>
          <h2 className="section-title">Off the screen, on the track.</h2>
          <p className="lede">{sports.intro}</p>
          <p className="mt-4 font-semibold">
            {sports.role}, {sports.events.join(" and ")}
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-4">
          {sports.medals.map((medal) => (
            <li
              key={`${medal.place}-${medal.event}`}
              className="rounded-2xl border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <p className="display text-2xl sm:text-3xl">{medal.place}</p>
              <p className="mt-1 text-sm" style={{ color: "var(--mute)" }}>
                {medal.event}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
