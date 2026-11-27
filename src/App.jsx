import { lazy, Suspense } from "react"
import About from "./components/About"
import Achievements from "./components/Achievements"
import Contact from "./components/Contact"
import DistanceRail from "./components/DistanceRail"
import Experience from "./components/Experience"
import Footer from "./components/Footer"
import Hero from "./components/Hero"
import Hobbies from "./components/Hobbies"
import Navbar from "./components/Navbar"
import Projects from "./components/Projects"
import Skills from "./components/Skills"
import Sports from "./components/Sports"

const Track3D = lazy(() => import("./components/Track3D"))

export default function App() {
  return (
    <>
      <a href="#about" className="skip-link btn-run">
        Skip to content
      </a>
      <Suspense fallback={null}>
        <Track3D />
      </Suspense>
      <Navbar />
      <DistanceRail />
      <div className="page">
        <main>
          <Hero />
          <About />
          <Skills />
          <Experience />
          <Projects />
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
