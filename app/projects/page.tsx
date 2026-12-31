import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { WorkDirectory } from "@/components/WorkDirectory";

export const metadata = { title: "Projects · Will Essilfie" };

export default function ProjectsPage() {
  return (
    <>
      <Navbar />
      <main>
        <Header />
        <h1 className="sr-only">Projects</h1>
        <nav className="frame jump-links" aria-label="Project sections">
          <a href="#selected-work">Selected product work</a>
          <a href="#ai-projects">Built outside work</a>
          <a href="#teaching">Teaching &amp; writing</a>
          <a href="#archive">Archive</a>
        </nav>
        <WorkDirectory full />
      </main>
      <Footer />
    </>
  );
}
