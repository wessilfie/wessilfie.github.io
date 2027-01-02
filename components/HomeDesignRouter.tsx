"use client";

import EmailReveal from "./EmailReveal";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import WayfindingIcon, { AirportIcon } from "./WayfindingIcons";
import Header from "./Header";
import { PassportFlight } from "./PassportDestination";
import SchipholNote from "./SchipholNote";
import ThemeSwitcher from "./ThemeSwitcher";
import ThemeAwareLink from "./ThemeAwareLink";
import ProjectCarousel from "./ProjectCarousel";

const stops = [
  ["about", "About"],
  ["selected-work", "Work"],
  ["ai-projects", "Projects"],
  ["writing", "Writing"],
  ["conferences", "Conferences"],
] as const;

function SectionNav() {
  const theme = useSearchParams().get("theme");
  const [active, setActive] = useState("about");

  useEffect(() => {
    const sections = stops.map(([id]) => document.getElementById(id)!);
    const header = document.querySelector<HTMLElement>(".journey-bar")!;
    const update = () => {
      const target = location.hash.split("#").at(-1)!;
      const end = sections[4].getBoundingClientRect().bottom <= window.innerHeight + 1;
      const current = sections.filter(el => el.getBoundingClientRect().top <= header.offsetHeight + 28);
      const writing = target === "writing" && sections[3].getBoundingClientRect().top > 0;
      setActive(end ? (writing ? "writing" : "conferences") : current.at(-1)?.id ?? "about");
    };
    const measure = () => {
      document.documentElement.style.setProperty("--sign-height", header.offsetHeight + "px");
      update();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(header);
    measure();
    const initial = document.getElementById(location.hash.split("#").at(-1)!);
    const initialDetails = initial?.closest("details");
    if (initialDetails) initialDetails.open = true;
    if (initial && window.scrollY === 0) {
      initial.scrollIntoView({ behavior: "instant" });
      initial.focus({ preventScroll: true });
    }
    // The bio above Work can gain or lose several lines as fonts load.
    // Keep the bookmark aligned unless the reader has already moved on.
    const bookmark = new AbortController();
    if (initial && (initial.closest("#selected-work") || header.closest("[data-theme=ams], [data-theme=sea]"))) {
      const cancel = () => bookmark.abort();
      for (const event of ["wheel", "touchmove", "pointerdown", "keydown"]) {
        window.addEventListener(event, cancel, { passive: true, signal: bookmark.signal });
      }
      const hash = location.hash;
      document.fonts.ready.then(() => {
        if (bookmark.signal.aborted) return;
        cancel();
        if (!initial.isConnected || location.hash !== hash) return;
        const target = parseFloat(getComputedStyle(initial).scrollMarginTop);
        const distance = Math.abs(initial.getBoundingClientRect().top - target);
        // Changing typefaces can move the first case by several lines.
        // Leave restored positions farther down the page alone.
        const limit = initial.closest("#selected-work") ? window.innerHeight / 3 : 48;
        if (distance > 1 && distance < limit) initial.scrollIntoView({ behavior: "instant" });
        update();
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      bookmark.abort();
      resize.disconnect();
      document.documentElement.style.removeProperty("--sign-height");
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);

  return (
    <nav className="station-map" aria-label="Page sections">
      {stops.map(([id, label]) => (
        <div className="station-stop" key={id}>
          <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
            {(theme === "ams" || theme === "sea") && <AirportIcon airport={theme} name={id} />}
            {label}
          </a>
        </div>
      ))}
    </nav>
  );
}

const twilioTutorial = "https://www.twilio.com/en-us/blog/developers/community/extending-your-flask-app-with-an-api";
const externalStops: Record<string,string> = {
  twilio: twilioTutorial,
  columbia: "https://www.college.columbia.edu/",
  cbs: "https://students.business.columbia.edu/graduation/deans-list-honors",
};
const marks: Record<string, string> = {
  columbia: "/evidence/columbia-crown.png",
  cbs: "/evidence/cbs-hermes.png",
  "selected-work": "/evidence/tpt.svg",
  rangeme: "/img/rangeme/rangeme.png",
  facebook: "/evidence/facebook.ico",
  twilio: "/img/twilio/twilio.jpg",
  anansi: "/evidence/anansi.svg",
};

function Stop({ id, children, suffix }: {id: string; children: string; suffix?: string}) {
  const mark = marks[id];
  const wraps = id === "cbs";
  const link = (
    <a className={wraps ? "via via-wrap" : "via"} href={externalStops[id] ?? `#${id}`}>
      <span>{children}</span>{wraps && "\u2060"}
      {mark && <span className="via-mark" aria-hidden="true" style={{ backgroundImage: `url(${mark})` }} />}
    </a>
  );
  return suffix ? <span className={wraps ? "via-unit via-unit-wrap" : "via-unit"}>{link}{wraps ? "\u2060" + suffix : suffix}</span> : link;
}

function ContactLinks({ footer = false }: { footer?: boolean }) {
  return (
    <nav className={`contact-stops${footer ? " footer-contact" : ""}`} aria-label={footer ? "Contact links in footer" : "Contact links"}>
      <EmailReveal className="contact-email"><WayfindingIcon name="email" />Email</EmailReveal>
      <a className="contact-linkedin" href="https://linkedin.com/in/wessilfie"><WayfindingIcon name="linkedin" />LinkedIn</a>
      <a className="contact-github" href="https://github.com/wessilfie"><WayfindingIcon name="github" />GitHub</a>
      <a className="contact-substack" href="https://essilfie.substack.com/"><WayfindingIcon name="substack" />Substack</a>
    </nav>
  );
}

function About({ passportScroll = false }: { passportScroll?: boolean } = {}) {
  return (
    <aside className="about-stop" aria-label="About Will" tabIndex={0}
      id={passportScroll ? "passport-biography" : undefined}
      aria-describedby={passportScroll ? "passport-bio-instructions" : undefined}>
      <p>I’m a product leader with 9+ years of experience in tech, working across consumer products, social media, marketplaces, and AI-powered search and discovery. I love building products that people love, not tolerate.</p>
      <p>I studied computer science and business management at <Stop id="columbia">Columbia</Stop> and later returned for my MBA at <Stop id="cbs" suffix=".">Columbia Business School</Stop> I’ve also written developer tutorials for <Stop id="twilio" suffix=".">Twilio</Stop></p>
      <p>At <Stop id="facebook" suffix=",">Meta (Facebook)</Stop> I worked as a product data scientist, using data and experiments to explore ways to reduce unwanted contact for women in emerging markets. At <Stop id="rangeme" suffix=",">RangeMe</Stop> I led early monetization and subscription product launches and built tools for small consumer packaged goods brands.</p>
      <p>Today, I lead product for <Stop id="selected-work">TPT’s</Stop> core marketplace, growth, and SEO. Outside of work, I’m writing <Stop id="ghana">my first play</Stop> and hope to produce Broadway shows in the future. Along the way, I’ve started building <Stop id="anansi" suffix=",">Anansi</Stop> a tool for playwrights, and other products that bring people together.</p>
      <p>I also <a className="via" href="https://app.notion.com/p/essilfie/166f6e9bf5ea80159ed9e5e567efd4b2?v=166f6e9bf5ea81aeaa73000c5f95d793">chronicle my cooking and baking adventures</a>, a tradition that started during COVID when friends and I shared recipes from our families and cultures over Zoom. I’ve kept experimenting and sharing what I’ve learned ever since.</p>
      <ContactLinks />
    </aside>
  );
}

function PassportSidebar() {
  const sidebar = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const panel = sidebar.current;
    const bio = panel?.querySelector<HTMLElement>(".about-stop");
    if (!panel || !bio) return;
    const desktop = window.matchMedia("(min-width: 941px) and (min-height: 541px)");
    const update = () => {
      const scrollable = desktop.matches && bio.scrollHeight > bio.clientHeight + 3;
      setOverflow(scrollable);
      setAtEnd(scrollable && bio.scrollTop + bio.clientHeight >= bio.scrollHeight - 3);
    };
    const observer = new ResizeObserver(update);
    observer.observe(bio);
    observer.observe(panel);
    bio.addEventListener("scroll", update, { passive: true });
    desktop.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      bio.removeEventListener("scroll", update);
      desktop.removeEventListener("change", update);
    };
  }, []);

  function continueBiography() {
    const bio = sidebar.current?.querySelector<HTMLElement>(".about-stop");
    if (!bio) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bio.scrollTo({ top: atEnd ? 0 : bio.scrollTop + Math.max(80, bio.clientHeight * .8), behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div className="passport-sidebar" ref={sidebar} data-bio-more={overflow && !atEnd ? "true" : undefined}>
      <div className="passport-dock" aria-hidden="true" />
      <About passportScroll={overflow} />
      {overflow && <>
        <span className="sr-only" id="passport-bio-instructions">Scroll inside the biography, use the arrow or page keys when focused, or use the continue reading button to read the remaining text.</span>
        <button type="button" className="passport-bio-scroll" aria-controls="passport-biography" onClick={continueBiography}>
          {atEnd ? "Back to start of bio" : "Continue reading"}
        </button>
      </>}
    </div>
  );
}

function Entry({ title, date }: {title: string; date?: string}) {
  return <div className="entry-title"><h3>{title}</h3>{date && <span>{date}</span>}</div>;
}

function Evidence({ sale = false }: { sale?: boolean }) {
  const slug = sale ? "collaborative-sales" : "seller-discounts";
  const alt = sale ? "TPT’s Special Ed Collaboration Sale lists participating stores and their discounted resources together." : "A follower discount available to apply to a resource in the TPT cart.";
  return (
    <>
      <figure>
        <Image src={sale ? "/evidence/collaborative-sales.jpg" : "/evidence/seller-discounts.png"}
          width={1024} height={sale ? 866 : 581} alt={alt} sizes="(max-width: 940px) 92vw, 730px" quality={90} />
        <figcaption>From the TPT Seller Blog</figcaption>
      </figure>
      <a className="project-action" href={`https://sellerblog.teacherspayteachers.com/${slug}/`} aria-label={`Learn more about ${sale ? "Collaborative Sales" : "Seller Discounts"}`}>Learn more</a>
    </>
  );
}

function ProductWork() {
  return (
    <section id="selected-work" tabIndex={-1} aria-labelledby="work-heading">
      <h2 id="work-heading">Work</h2>
      <article id="tpt" tabIndex={-1}>
        <Entry title="TPT (part of IXL Learning)" date="2021–Present" />
        <div className="work-project" id="tpt-bot" tabIndex={-1}>
          <div className="entry-title work-project-title"><h4>TPT Bot</h4><span>2026</span></div>
          <p>TPT Bot is an AI-powered customer support agent that answers common questions and connects teachers and sellers with the resources they need. This helps our users get answers faster and lets our customer experience team focus on more complex questions.</p>
          <p>Our original bot relied on a basic decision tree and struggled with questions that didn’t fit its predefined paths. I built a side prototype and led the work to turn it into a production-ready system, now available to TPT’s community of millions of users.</p>
          <p>We use frontier AI models, retrieval-augmented systems, and guardrails to deliver high-quality answers. We’re already seeing positive feedback from users who engage with TPT Bot.</p>
          <a className="project-action" href="https://www.teacherspayteachers.com/Contact" aria-label="Learn more about TPT Bot on TPT’s Contact Us page">Learn more</a>
        </div>
        <div className="work-project" id="buy-now" tabIndex={-1}>
          <div className="entry-title work-project-title"><h4>Buy Now</h4><span>2026</span></div>
          <p>Buy Now lets teachers with a saved payment method purchase a resource directly from its product page, without going through the cart.</p>
          <p>I helped champion and build the product, partnering with teams on the purchase experience and evaluating its impact on completed purchases.</p>
          <a className="project-action" href="https://sellerblog.teacherspayteachers.com/buy-now-guest-checkout/" aria-label="Learn more about TPT’s Buy Now feature">Learn more</a>
        </div>
        <div className="work-project" id="discovery" tabIndex={-1}>
          <div className="entry-title work-project-title"><h4>Discovery beyond TPT</h4><span>2026</span></div>
          <p>This work helps teachers discover TPT resources outside our marketplace, whether they start on Google or ask an AI assistant.</p>
          <p>I led product work across SEO and AI discovery, including building tools to measure which questions surfaced TPT resources. I used those insights to identify opportunities and guide work to improve TPT’s visibility in search results and AI answers.</p>
        </div>
        <div className="work-project" id="collaborative-sales" tabIndex={-1}>
          <div className="entry-title work-project-title"><h4>Collaborative Sales</h4><span>2025</span></div>
          <p>Collaborative Sales lets eligible TPT sellers run a sale together and share a single sale page with teachers, without changing their product titles.</p>
          <p>I identified the opportunity in TPT’s search data, where sellers were adding hashtags to product titles to run sales together. I led the data analysis, seller interviews, and product discovery, then led the teams through development, beta testing, and rollout to eligible sellers. This also gave us an opportunity to improve SEO.</p>
          <Evidence sale />
        </div>
        <div className="work-project" id="seller-discounts" tabIndex={-1}>
          <div className="entry-title work-project-title"><h4>Seller Discounts</h4><span>2025</span></div>
          <p>For years, one of the top feature requests from TPT sellers was the ability to create promo codes for their buyers. But we had seen other marketplaces struggle with codes getting shared online and used by buyers who were never intended to receive the discount.</p>
          <p>I led product discovery and development of Seller Discounts, a system that identifies the buyers relevant to a seller’s offer and presents the discount directly to them. Buyers don’t need a promo code. This helps sellers drive incremental sales by targeting their offers to specific groups of buyers rather than offering a discount to everyone.</p>
          <Evidence />
        </div>
      </article>
      <article id="rangeme" tabIndex={-1}>
        <Entry title="RangeMe" date="2019–2021" />
        <h4>RangeMe Plus</h4>
        <p>I led the launch of RangeMe’s second-ever subscription tier, RangeMe Plus, designed for up-and-coming brands looking to break into major retailers like Whole Foods and Trader Joe’s. I led the work from pricing strategy through the launch of the products included in the subscription.</p>
        <h4>Lead Tracker</h4>
        <p>One of those products was Lead Tracker, a retail sales CRM designed specifically for small consumer packaged goods brands. It helps them organize buyer relationships, understand the status of their pitches, and decide what they need to do to reach their next set of retailers.</p>
        <blockquote>“This is a unique feature that helps us stay organized when managing different stages of our sales pipeline.”
          <cite>McKenzie Wright, then Senior Export Manager at TensCare</cite>
        </blockquote>
        <a className="project-action" href="https://www.rangeme.com/blog/tenscare-shocks-retailers-with-innovative-electro-therapy-pain-relief/" aria-label="Learn more about how TensCare used Lead Tracker">Learn more</a>
      </article>
      <article id="facebook" tabIndex={-1}>
        <Entry title="Facebook (now Meta)" date="2018–2019" />
        <p>I was one of two product data scientists on Facebook’s Women in Emerging Markets team, focused on helping more women feel safe and comfortable joining Facebook in countries with significant gender imbalances, including India, Pakistan, Bangladesh, and Nigeria.</p>
        <p>A <a href="https://data2x.org/wp-content/uploads/2019/11/FBGoogleAdvertisingData-GenderDigitalDivide.pdf#page=2">2019 analysis of Facebook data</a> estimated that women accounted for about 23% of monthly active Facebook users in India, compared with 51% in Belgium.</p>
        <p>On that team, I used data and experimentation to understand and successfully reduce unwanted contact directed at women in these markets, contributing to significant improvements in our trust and safety work.</p>
      </article>
    </section>
  );
}

function ThemeExplanation() {
  const passport = useSearchParams().get("theme") === "passport";
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pinned = useRef(false);
  const [open, setOpen] = useState(false);
  const id = useId();

  const close = () => { pinned.current = false; setOpen(false); };
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  return <div className="theme-explanation" ref={wrapper}
    onPointerEnter={e => { if (e.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches) setOpen(true); }}
    onPointerLeave={e => { if (e.pointerType === "mouse" && !pinned.current && !trigger.current?.matches(":focus-visible")) setOpen(false); }}
    onBlur={e => { if (!wrapper.current?.contains(e.relatedTarget as Node)) close(); }}>
    <button className="theme-explanation-trigger" ref={trigger} aria-expanded={open} aria-controls={id} type="button"
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setOpen(true); }}
      onClick={() => { if (pinned.current) close(); else { pinned.current = true; setOpen(true); } }}>
      {passport ? "About the passport theme" : "Why are there transit themes?"}
    </button>
    <div className="theme-explanation-popover" id={id} hidden={!open}><p>{passport ? "The airplane is made from passport-stamp artwork I first designed for my 30th birthday. This theme gives that design its own home here." : "I love to travel, and I wanted this site to celebrate the design languages of some of my favorite transit systems around the world. Each theme shows that city’s local time. I plan to add more as I travel and discover new design systems."}</p></div>
  </div>;
}

export default function HomeDesignRouter() {
  const passport = useSearchParams().get("theme") === "passport";
  return (
    <div className="journey" id="about" tabIndex={-1}>
      <Header><SectionNav /></Header>
      {passport && <PassportFlight />}
      <div className="frame journey-body">
        {passport ? <PassportSidebar /> : <About />}
        <main className="journal">
          <ProductWork />
          <section id="ai-projects" tabIndex={-1}>
            <h2>Projects</h2>
            <article id="ghana" tabIndex={-1}>
              <Entry title="Ghana, Have Faith" date="In development · 2027" />
              <p>Ghana, Have Faith is the first play I’m writing, set against the backdrop of Detty December, the growing trend of tourists visiting Ghana each December. I’m interested in the experiences of first-generation immigrants who don’t feel fully American, but don’t feel fully Ghanaian either.</p>
              <p>It’s a feeling I think resonates well beyond the Ghanaian-American experience. I’m excited to share more about the play in 2027.</p>
            </article>
            <article id="jump-the-line" tabIndex={-1}>
              <Entry title="Jump the Line" date="In development" />
              <p>Alongside my play, I’m interested in building worlds around a story so fans have more ways to engage with it. That’s why I’m building Jump the Line, a game set in Accra and designed for iPhone. Players meet some of the characters from Ghana, Have Faith as they journey through the skies of Accra on a flying suitcase.</p>
              <figure className="project-visual">
                <Image src="/evidence/projects/jump-the-line-gameplay.webp" width={2034} height={1398} alt="Faith flying above Accra International Airport on a suitcase, with dive and rocket controls." sizes="(max-width: 940px) 92vw, 730px" quality={90} />
                <figcaption>Fly above Accra International Airport in the current iPhone build.</figcaption>
              </figure>
            </article>
            <article id="stand-clear" tabIndex={-1}>
              <Entry title="Stand Clear" date="In development · 2027" />
              <p>I’m often trying to figure out when the next train is coming so I can decide which subway to take. I wanted an app designed for iPhone Duo with the same ease of use and attention to design that I love about Flighty.</p>
              <p>That’s why I’m building Stand Clear. It uses MTA data to make getting around New York City a little more seamless. I’m hoping to release it on the App Store in 2027.</p>
              <ProjectCarousel title="Stand Clear" slides={[
                {src:"/evidence/projects/stand-clear-map.webp", width:2868, height:1320, alt:"Map of Downtown Brooklyn with colored subway lines and moving train markers.", caption:"Explore the subway map (demo data)."},
                {src:"/evidence/projects/stand-clear-board.webp", width:2868, height:1320, alt:"Glanceable A train board showing the next departure for Ozone Park–Lefferts Boulevard in five minutes.", caption:"Departure board in tabletop mode (demo data)."},
              ]} />
            </article>
            <article id="will-at-30" tabIndex={-1}>
              <div className="entry-title"><h3 className="birthday-title">Will<span className="birthday-at">@</span>30</h3><time dateTime="2026-11">2026</time></div>
              <p>For my 30th birthday, I built a travel-themed design system to celebrate the places I’ve been and the people I love and care about. The airplane is made from passport stamps representing places I’ve visited or plan to visit in the near future. Guests could add drawings and memories to my digital photo book, where I catalog my birthday celebrations.</p>
              <figure className="project-visual birthday-art">
                <Image src="/evidence/projects/will30-aircraft.webp" width={3240} height={660} alt="An aircraft silhouette assembled from colorful travel stamps." sizes="(max-width: 940px) 92vw, 730px" quality={90} />
                <figcaption>Aircraft assembled from passport stamps.</figcaption>
              </figure>
            </article>
            <article id="anansi" tabIndex={-1}>
              <div className="entry-title"><h3>Anansi</h3><time dateTime="2026-10">2026</time></div>
              <p>I wanted to build software focused explicitly on the needs of playwrights. Most scriptwriting software is designed for film and TV. Anansi helps playwrights go from opening line to opening night, bringing in collaborators, collecting feedback in the format they need, and continuing to work on their scripts from anywhere.</p>
              <p>Building Anansi independently has been a new experience for me, and I’m grateful for the ways AI has helped me improve and speed up my product development process.</p>
              <a className="project-action" href="https://anansi.essilfie.com/" aria-label="Learn more about Anansi">Learn more</a>
            </article>
            <article id="akwaaba-air" tabIndex={-1}>
              <div className="entry-title"><h3>Akwaaba Air</h3><time dateTime="2026-06">2026</time></div>
              <p>I was inspired by design and art from Ghana’s early years of independence, particularly the hand-drawn lettering on a 1962 Ghana Airways route map. I wanted to create a modern typeface that captured that same spirit and that I could use across different projects.</p>
              <p>That became Akwaaba Air, a typeface I’m using in the visual identity for my play, Ghana, Have Faith.</p>
              <figure className="project-visual akwaaba-reference">
                <div className="akwaaba-pair">
                  <div className="akwaaba-source"><Image src="/evidence/projects/ghana-airways-route-map.webp" width={1456} height={2019} alt="Illustrated 1962 Ghana Airways route-map cover with hand-lettered Ghana." sizes="(max-width: 940px) 46vw, 365px" quality={90} /><span>Inspiration · 1962</span></div>
                  <div className="akwaaba-specimen"><span className="specimen-label">Typeface · 2026</span><span className="specimen-name">Akwaaba<br />Air</span><span className="specimen-detail">ABCDEFGHIJKLMNOPQRSTUVWXYZ</span></div>
                </div>
                <figcaption>Ghana Airways route map (artist unknown) and the Akwaaba Air typeface.</figcaption>
              </figure>
              <a className="project-action" href="https://essilfie.substack.com/p/claude-code-for-mbas-part-5" aria-label="Learn more about how I made Akwaaba Air">Learn more</a>
            </article>
            <article id="us-with-the-world" tabIndex={-1}>
              <div className="entry-title"><h3>Us With the World</h3><time dateTime="2026-04">2026</time></div>
              <p>I wanted to catalog the work of artists and artisans from around the world. I created Us with the World to share their work and stories and the ways they’ve changed how I see the world.</p>
              <a className="project-action" href="https://uswiththeworld.com/" aria-label="Learn more about Us With the World">Learn more</a>
            </article>
            <details className="other-builds">
              <summary>Earlier projects</summary>
              <div id="coffeecu" tabIndex={-1}>
                <h4>Coffee@CU</h4>
                <p>I worked on Coffee@CU, a platform that helped people in the Columbia community meet over coffee. Hundreds of students used it to form friendships, meet co-founders, and in some cases meet the people they went on to marry.</p>
                <p>I worked on a rebuild during business school, bringing Coffee@CU back with a new design system.</p>
                <ThemeAwareLink className="project-action" href="/projects/coffeecu"
                  aria-label="Learn more about rebuilding Coffee@CU" onNavigate={() => window.history.replaceState(null, "", "#coffeecu")}>Learn more</ThemeAwareLink>
              </div>
              <div><a href="https://essilfie.substack.com/p/claude-code-for-mbas-part-3">Happiness Wall</a><p>A prototype for recording one happy moment each day.</p></div>
              <div><ThemeAwareLink href="/projects/enyo">Enyo</ThemeAwareLink><p>I built Enyo so someone I’d just met could scan a QR code on my lock screen to find me on LinkedIn.</p></div>
              <div><ThemeAwareLink href="/projects/bilt-rewards-calculator">Bilt Rewards Calculator</ThemeAwareLink><p>An interactive comparison of rewards under different spending choices.</p></div>
              <div><ThemeAwareLink href="/projects/synthetic-twins">Synthetic Twins</ThemeAwareLink><p>I built a prototype that uses LLMs to simulate early UX research. My goal was to iterate faster by comparing how different personas reacted to a concept and deciding what to change or test with real people next.</p></div>
              <div><ThemeAwareLink href="/projects/cbs-emba-bot">CBS EMBA Bot</ThemeAwareLink><p>A prototype for answering questions about Columbia’s Executive MBA.</p></div>
            </details>
          </section>
          <section id="writing" tabIndex={-1}>
            <h2>Writing</h2>
            <article>
              <Entry title="Will with the World" />
              <p>On Substack I write about my life, the theater I see and the things I build to bring people together.</p>
              <div className="piece">
                <a href="https://essilfie.substack.com/p/who-gets-to-have-a-love-story">Shifting What a Love Story Can Be</a>
                <p>After seeing <em>Shifters</em>, I kept thinking about which couples come to mind when we talk about romance.</p>
              </div>
              <div className="piece" id="teaching" tabIndex={-1}>
                <a id="claude-code-for-mbas" href="https://essilfie.substack.com/p/claude-code-for-mbas-part-4">Claude Code for MBAs</a>
                <p>I taught 74 students at Columbia Business School to build chatbots and websites. By the end of the hour, everyone had a working chatbot. I wrote a guide for people who wanted to try it from their phones.</p>
              </div>
              <a className="project-action" href="https://essilfie.substack.com/" aria-label="Learn more about Will with the World on Substack">Learn more</a>
            </article>
            <article>
              <Entry title="Bankrate" date="2023–2025" />
              <p>As a <a href="https://www.bankrate.com/authors/will-essilfie/">personal finance contributor</a>, I wrote about aviation, frequent flyer programs and the basics of credit cards and points.</p>
              <div className="piece"><a href="https://www.bankrate.com/archive/how-to-spend-your-sapphire-bonus/">Ten ways to use a Sapphire bonus</a></div>
            </article>
            <article>
              <Entry title="Twilio" date="2017–2018" />
              <p>I was a freelance technical writer for Twilio, writing articles about how developers could use Twilio’s APIs to bring different product ideas to life. I focused primarily on early chatbots and using Twilio’s APIs alongside other AI products to create more interactive experiences over text messaging and Facebook Messenger.</p>
              <a className="project-action" href="https://www.twilio.com/en-us/blog/authors/author.wessilfie" aria-label="Learn more about my Twilio articles">Learn more</a>
            </article>
          </section>
          <section id="conferences" tabIndex={-1}>
            <h2 id="community" tabIndex={-1}>Conferences</h2>
            <article>
              <Entry title="Mastering AI for Product Excellence" date="2023" />
              <p>I helped organize and co-host the New York City part of this conference with the Black Product Managers Network and Meta. More than 400 people joined across three offices and online.</p>
              <a className="project-action" href="https://www.linkedin.com/posts/wessilfie_productmanagement-generativeai-productinnovation-activity-7140362167064629251-KZZ2" aria-label="Learn more about Mastering AI for Product Excellence">Learn more</a>
            </article>
          </section>
        </main>
      </div>
      <footer className="frame theme-footer">
        <ContactLinks footer />
        <ThemeSwitcher themed />
        <ThemeExplanation />
        <SchipholNote />
      </footer>
    </div>
  );
}
