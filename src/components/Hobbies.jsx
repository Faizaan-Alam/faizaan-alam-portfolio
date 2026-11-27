import { hobbies, hobbiesIntro } from "../data/hobbies"

export default function Hobbies() {
  return (
    <section id="hobbies" className="band">
      <div className="wrap">
        <h2 className="section-title">Off the keyboard.</h2>
        <p className="lede">{hobbiesIntro}</p>

        <div className="mt-12 grid gap-x-12 sm:grid-cols-2">
          {hobbies.map((hobby) => (
            <article key={hobby.id} className="border-t py-6" style={{ borderColor: "var(--line)" }}>
              <h3 className="display text-4xl">{hobby.title}</h3>
              <p className="mt-2 text-[0.95rem]" style={{ color: "var(--mute)" }}>
                {hobby.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
