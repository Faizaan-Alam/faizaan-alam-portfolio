import { useState } from "react"
import { personal } from "../data/personal"

const links = [
  { label: "Email", href: `mailto:${personal.email}`, value: personal.email },
  { label: "Phone", href: personal.phoneHref, value: personal.phone },
  { label: "GitHub", href: personal.github, value: personal.githubHandle },
  { label: "LinkedIn", href: personal.linkedin, value: "faizaan-alam" },
]

const emptyForm = {
  name: "",
  email: "",
  message: "",
  company: "",
}

export default function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState("idle")
  const [error, setError] = useState("")

  function update(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }))
    }
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (form.company) {
      setStatus("success")
      setForm(emptyForm)
      return
    }

    setStatus("sending")
    setError("")

    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(personal.email)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            message: form.message.trim(),
            _subject: personal.contactForm.subject,
            _template: "table",
            _captcha: "false",
          }),
        },
      )

      const data = await response.json().catch(() => ({}))
      const ok = response.ok && (data.success === true || data.success === "true")

      if (!ok) {
        throw new Error(data.message || "Could not send the message.")
      }

      setStatus("success")
      setForm(emptyForm)
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : personal.contactForm.error)
    }
  }

  return (
    <section id="contact" className="band">
      <div className="wrap">
        <h2 className="section-title">Write to me.</h2>
        <p className="lede">{personal.availability}</p>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <form className="relative" onSubmit={onSubmit}>
            <p style={{ color: "var(--mute)" }}>
              Your message goes straight to my inbox, and I reply to the email you enter.
            </p>

            <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.company}
                onChange={update("company")}
              />
            </div>

            <div className="mt-6 grid gap-5">
              <label className="field" htmlFor="contact-name">
                <span>Name</span>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={update("name")}
                />
              </label>
              <label className="field" htmlFor="contact-email">
                <span>Email</span>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={update("email")}
                />
              </label>
              <label className="field" htmlFor="contact-message">
                <span>Message</span>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={6}
                  value={form.message}
                  onChange={update("message")}
                />
              </label>
            </div>

            <div className="mt-6">
              <button type="submit" className="btn-run" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </div>

            <div className="mt-4 min-h-6" aria-live="polite">
              {status === "success" ? (
                <p className="text-[0.95rem]" style={{ color: "#8fe3a8" }}>
                  {personal.contactForm.success}
                </p>
              ) : null}
              {status === "error" ? (
                <p className="text-[0.95rem]" style={{ color: "#ff9a8a" }}>
                  {error || personal.contactForm.error}{" "}
                  <a href={`mailto:${personal.email}`} className="underline">
                    {personal.email}
                  </a>
                </p>
              ) : null}
            </div>
          </form>

          <ul className="content-start">
            {links.map((item) => (
              <li key={item.label} className="border-t py-5" style={{ borderColor: "var(--line)" }}>
                <p className="text-sm" style={{ color: "var(--mute)" }}>
                  {item.label}
                </p>
                <a
                  href={item.href}
                  className="mt-1 inline-block text-xl font-semibold break-all underline-offset-4 hover:underline"
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                >
                  {item.value}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
