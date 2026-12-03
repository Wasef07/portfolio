import About from "@/components/About";
import Hero from "@/components/Hero";
import Nav from "@/components/Nav";
import Skills from "@/components/Skills";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <section id="projects" className="grid min-h-screen place-items-center bg-c3">
          <h2 className="font-display text-4xl">Projects</h2>
        </section>
        <Skills />
      </main>
      <footer id="contact" className="grid min-h-screen place-items-center bg-c4">
        <h2 className="font-display text-4xl">Contact</h2>
      </footer>
    </>
  );
}