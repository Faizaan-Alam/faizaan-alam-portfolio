import { sports } from "../data/sports"

const medalColor = {
  Gold: "#ffd45c",
  Silver: "#d7dce8",
  Bronze: "#d99a6c",
}

export default function Sports() {
  return (
    <section id="sports" className="band-open" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap min-h-[90svh]">
        <h2 className="section-title">{sports.title}</h2>
        <p className="lede" style={{ color: "rgb(237 240 247 / 0.85)" }}>
          {sports.intro}
        </p>
        <p className="mt-4 font-semibold">
          {sports.role}, {sports.events.join(" and ")}
        </p>

        <ul className="mt-14 grid gap-8 sm:grid-cols-3">
          {sports.medals.map((medal) => (
            <li key={`${medal.place}-${medal.event}`}>
              <p className="display text-7xl sm:text-8xl" style={{ color: medalColor[medal.place] }}>
                {medal.place}
              </p>
              <p className="mt-2 font-semibold">{medal.event}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
