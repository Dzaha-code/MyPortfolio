import Hero from '../components/hero/Hero';
import Projects from '../components/projects/Projects';
import About from '../components/about/About';
import Journey from '../components/journey/Journey';
import Contact from '../components/contact/Contact';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Projects />
      <About />
      <Journey />
      <Contact />
    </>
  );
}
