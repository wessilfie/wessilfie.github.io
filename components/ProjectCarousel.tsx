"use client";
import { useState } from "react";
import Image from "next/image";

type Slide = { src: string; width: number; height: number; alt: string; caption: string };
export default function ProjectCarousel({ title, slides }: { title: string; slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  function move(step: number) { setIndex(i => (i + step + slides.length) % slides.length); }
  return (
    <section className="project-carousel" role="region" aria-roledescription="carousel" aria-label={title + " screenshots"}
      onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); } }}>
      <figure className="project-visual">
        <div className="carousel-stage" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>
          <Image key={slide.src} src={slide.src} alt={slide.alt} width={slide.width} height={slide.height} sizes="(max-width: 940px) 92vw, 730px" quality={90} />
        </div>
        <figcaption className="carousel-controls">
          <span className="carousel-caption" aria-live="polite" aria-atomic="true">{slide.caption}<span className="carousel-count"> · {index + 1} of {slides.length}</span></span>
          <span className="carousel-arrows">
            <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg></button>
            <button type="button" onClick={() => move(1)} aria-label="Next screenshot"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6"/></svg></button>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
