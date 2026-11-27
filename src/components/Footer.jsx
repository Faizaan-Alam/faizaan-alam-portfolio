import { personal } from "../data/personal"

export default function Footer() {
  return (
    <footer className="band">
      <div className="mx-auto flex max-w-[76rem] flex-col gap-2 px-[var(--gutter)] py-8 text-sm sm:flex-row sm:justify-between lg:pr-[calc(var(--gutter)+4.5rem)]" style={{ color: "var(--mute)" }}>
        <p>
          © {new Date().getFullYear()} {personal.name}
        </p>
        <p>Finish line. Thanks for running it.</p>
      </div>
    </footer>
  )
}
