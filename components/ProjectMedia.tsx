"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProjectMedia as Media } from "@/constants/projects";

const IMAGE_DURATION = 4500;

export default function ProjectMedia({ media, title, priority }: { media: Media[]; title: string; priority: boolean }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const count = media.length;
  const paused = hovered || focused;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setSeen(true);
    }, { rootMargin: "200px 0px" });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  // Images advance on a timer; clips advance when they finish playing.
  useEffect(() => {
    if (count < 2 || paused || !visible || reducedMotion || media[index].type === "video") return;
    const timer = setTimeout(() => setIndex((current) => (current + 1) % count), IMAGE_DURATION);
    return () => clearTimeout(timer);
  }, [count, index, media, paused, reducedMotion, visible]);

  // A clip rewinds when its slide comes back, not when it leaves, so the outgoing slide holds its last frame under the fade.
  const shownIndex = useRef(index);
  useEffect(() => {
    const changed = shownIndex.current !== index;
    shownIndex.current = index;
    videoRefs.current.forEach((video, slide) => {
      if (!video) return;
      if (slide === index && visible && !reducedMotion) {
        if (changed || video.ended) video.currentTime = 0;
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [index, reducedMotion, visible]);

  const select = (slide: number) => setIndex((slide + count) % count);
  const swipeStart = useRef<number | null>(null);

  return (
    <div
      ref={frameRef}
      className="project-media"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} media`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      // A horizontal swipe on touch screens moves between slides; vertical drags still scroll the page.
      onPointerDown={(event) => { if (event.pointerType === "touch") swipeStart.current = event.clientX; }}
      onPointerUp={(event) => {
        if (swipeStart.current === null || count < 2) return;
        const distance = event.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(distance) > 40) select(index + (distance < 0 ? 1 : -1));
      }}
      onPointerCancel={() => { swipeStart.current = null; }}
    >
      {media.map((item, slide) => {
        const active = slide === index;
        return (
          <div key={item.src} className="project-slide" data-active={active} data-fit={item.fit ?? "cover"} role="group" aria-roledescription="slide" aria-label={`${slide + 1} of ${count}`} aria-hidden={!active} inert={!active}>
            {item.type === "image" ? (
              <Image src={item.src} alt={item.alt} fill sizes="(max-width: 700px) 100vw, 340px" priority={priority && slide === 0} />
            ) : (
              <video
                ref={(element) => { videoRefs.current[slide] = element; }}
                src={seen ? item.src : undefined}
                poster={item.poster}
                aria-label={item.alt}
                muted
                playsInline
                loop={count === 1 || paused}
                preload="none"
                onEnded={() => { if (count > 1) select(slide + 1); }}
              />
            )}
          </div>
        );
      })}
      {count > 1 && (
        <>
          <button type="button" className="project-arrow" data-side="previous" aria-label="Previous slide" onClick={() => select(index - 1)}>
            <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button type="button" className="project-arrow" data-side="next" aria-label="Next slide" onClick={() => select(index + 1)}>
            <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </>
      )}
      {count > 1 && (
        <div className="project-dots" onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const next = (index + (event.key === "ArrowRight" ? 1 : -1) + count) % count;
          select(next);
          event.currentTarget.querySelectorAll("button")[next]?.focus();
        }}>
          {media.map((item, slide) => (
            <button key={item.src} type="button" aria-label={`Show ${slide + 1} of ${count}`} aria-current={slide === index ? "true" : undefined} tabIndex={slide === index ? 0 : -1} onClick={() => select(slide)} />
          ))}
        </div>
      )}
    </div>
  );
}
