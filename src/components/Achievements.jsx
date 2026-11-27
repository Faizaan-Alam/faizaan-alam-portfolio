import { achievements } from "../data/achievements"

export default function Achievements() {
  return (
    <section id="achievements" className="band">
      <div className="wrap">
        <h2 className="section-title">On the record.</h2>
        <ul className="mt-12">
          {achievements.map((item) => (
            <li
              key={item.title}
              className="grid gap-1 border-t py-5 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-6"
              style={{ borderColor: "var(--line)" }}
            >
              <p className="text-sm" style={{ color: "var(--mute)" }}>
                {item.kind}
              </p>
              <div>
                <p className="text-lg font-semibold">{item.title}</p>
                <p className="text-[0.95rem]" style={{ color: "var(--mute)" }}>
                  {item.detail}
                </p>
              </div>
              <p className="text-sm" style={{ color: "var(--mute)" }}>
                {item.year || ""}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
