import { personal } from "../data/personal"

export default function Footer() {
  return (
    <footer className="band">
      <div
        className="mx-auto flex max-w-[76rem] flex-col gap-2 px-[var(--gutter)] py-8 text-sm sm:flex-row sm:justify-between"
        style={{ color: "var(--mute)" }}
      >
        <p>
          © {new Date().getFullYear()} {personal.name}
        </p>
        <p>
          <a href={personal.github} className="hover:underline" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          {"  "}
          <a href={personal.linkedin} className="ml-4 hover:underline" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </p>
      </div>
    </footer>
  )
}
