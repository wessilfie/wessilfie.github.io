import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ThemeAwareLink from "@/components/ThemeAwareLink";
import { cases } from "@/components/WorkDirectory";
import { getProjectBySlug } from "@/lib/projects";
import { projectTools } from "@/lib/project-tools";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ theme?: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = cases.find(item => item.slug === slug) ?? await getProjectBySlug(slug);
  return { title: project ? `${project.title} · Will Essilfie` : "Project not found" };
}

async function ProjectArticle({ slug, theme }: { slug: string; theme?: string }) {
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const tools = projectTools[slug];
  const html = project.contentHtml ?? "";
  // A few legacy articles link directly to other markdown projects.
  const article = theme ? html.replace(/href="(\/projects\/[\w-]+)"/g,
    `href="$1?theme=${encodeURIComponent(theme)}"`) : html;

  return (
    <article className="story">
      <h1>{project.title}</h1>
      {tools && <p className="stack">{tools.label} {tools.items.join(" · ")}</p>}
      {project.imageSlug && !article.includes(`src="${project.imageSlug}"`) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.imageSlug} alt={project.title} />
      )}
      <div dangerouslySetInnerHTML={{ __html: article }} />
      {project.externalLink && <a href={project.externalLink}>Visit {project.title}</a>}
    </article>
  );
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug === "collaborative-sales" || slug === "search-ranking" || slug === "seller-discounts") {
    const { theme } = await searchParams;
    redirect("/" + (theme ? "?theme=" + encodeURIComponent(theme) : "") + (slug === "search-ranking" ? "#selected-work" : "#" + slug));
  }

  return (
    <>
      <Navbar />
      <main className="frame detail">
        <ThemeAwareLink href="/projects" className="back">All projects</ThemeAwareLink>
        <ProjectArticle slug={slug} theme={(await searchParams).theme} />
      </main>
      <Footer />
    </>
  );
}
