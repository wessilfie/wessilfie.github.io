import ThemeAwareLink from "./ThemeAwareLink";

export const cases = [
  {
    slug: "collaborative-sales", title: "Collaborative Sales",
    summary: "Sellers used to add the same hashtag to every product title. Now each shop chooses what to put on one shared sale page.",
    action: "Read about Collaborative Sales",
  },
];

const outside = [
  { slug: "anansi", title: "Anansi", summary: "While writing my first play, I built Anansi to help playwrights go from opening line to opening night." },
  { slug: "stand-clear", title: "Stand Clear", summary: "I built an iPhone app to check arrivals at your station and follow trains across New York. I’m planning an App Store release in 2027." },
];

const archive = [
  ["synthetic-twins", "Synthetic Twins"],
  ["cbs-emba-bot", "CBS EMBA Bot Demo"],
  ["coffeecu", "Coffee@CU"],
  ["enyo", "Enyo"],
  ["happiness-wall", "Happiness Wall"],
  ["bilt-rewards-calculator", "Bilt Rewards Calculator"],
  ["dearfirstyear", "Dear First Year"],
  ["favoriterecipes", "Will’s Favorite Recipes"],
  ["productresources", "Product Management Resources"],
  ["lionbot", "LionBot"],
  ["foodrecs", "The Most Important Site in Human History"],
  ["twilio", "Technical writing at Twilio"],
  ["resumes", "Intro to Resumes"],
  ["thelion", "The Columbia Lion"],
  ["adi", "ADI"],
];

export function WorkDirectory({ full = false }: { full?: boolean }) {
  return (
    <div className="frame directory">
      <section aria-labelledby="selected-work">
        <h2 id="selected-work" tabIndex={-1}>Selected product work</h2>
        <ol className="route-list">
          {cases.map(({ slug, title, summary, action }, index) => (
            <li key={slug}>
              <ThemeAwareLink href={`/projects/${slug}`}>
                <span className="stop" aria-hidden="true">{index + 1}</span>
                <div><h3>{title}</h3><p>{summary}</p></div>
                <span className="case-link">{action}</span>
              </ThemeAwareLink>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="ai-projects">
        <h2 id="ai-projects">Built outside work</h2>
        <div className="columns">
          {outside.map(({ slug, title, summary }) => (
            <div key={slug}>
              <h3><ThemeAwareLink href={`/projects/${slug}`}>{title}</ThemeAwareLink></h3>
              <p>{summary}</p>
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="teaching">
        <h2 id="teaching">Teaching &amp; writing</h2>
        <div className="columns">
          <div>
            <h3><ThemeAwareLink href="/projects/claude-code-for-mbas">Claude Code for MBAs</ThemeAwareLink></h3>
            <p>I taught 74 students at Columbia Business School to build chatbots and websites. My guide walks through building an app from a phone.</p>
            <a href="https://essilfie.substack.com/p/claude-code-for-mbas-part-4">Read the workshop recap and guide</a>
          </div>
        </div>
      </section>
      {full && (
        <section aria-labelledby="archive">
          <h2 id="archive">Project archive</h2>
          <ul className="archive">
            {archive.map(([slug, title]) => <li key={slug}><ThemeAwareLink href={`/projects/${slug}`}>{title}</ThemeAwareLink></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
