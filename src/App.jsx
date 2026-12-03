import About from "./components/About"
import Achievements from "./components/Achievements"
import Contact from "./components/Contact"
import Experience from "./components/Experience"
import Footer from "./components/Footer"
import Hero from "./components/Hero"
import Hobbies from "./components/Hobbies"
import MotionReel from "./components/MotionReel"
import Navbar from "./components/Navbar"
import Projects from "./components/Projects"
import Research from "./components/Research"
import Skills from "./components/Skills"
import Sports from "./components/Sports"

export default function App() {
  return (
    <>
      <a href="#about" className="skip-link btn-run">
        Skip to content
      </a>
      <div className="ledger-bg" aria-hidden="true" />
      <Navbar />
      <div className="page">
        <main>
          <Hero />
          <About />
          <Skills />
          <Experience />
          <Projects />
          <MotionReel />
          <Research />
          <Hobbies />
          <Sports />
          <Achievements />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
