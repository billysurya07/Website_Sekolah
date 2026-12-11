"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;

    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    return () => window.removeEventListener("scroll", updateHeader);
  }, [pathname]);

  useEffect(() => {
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealElements = document.querySelectorAll<HTMLElement>(
      "main:not(.dashboard):not(.login-page) > section, main:not(.dashboard):not(.login-page) article, main:not(.dashboard):not(.login-page) .gallery-grid figure",
    );

    if (reducedMotion) {
      revealElements.forEach((element) => element.classList.add("is-visible"));
      if (progress) progress.hidden = true;
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (entry.target.classList.contains("story-step")) {
            entry.target.classList.toggle("story-active", entry.intersectionRatio > 0.35);
          }
        } else if (entry.target.classList.contains("story-step")) {
          entry.target.classList.remove("story-active");
        }
      });
    }, { threshold: [0.12, 0.35, 0.65], rootMargin: "0px 0px -8% 0px" });

    revealElements.forEach((element) => {
      element.classList.add("motion-reveal");
      observer.observe(element);
    });

    let frame = 0;
    const updateScrollEffects = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) progress.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;

        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((element) => {
          const rect = element.getBoundingClientRect();
          const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.08;
          element.style.setProperty("--parallax-y", `${Math.max(-45, Math.min(45, offset))}px`);
        });
      });
    };

    updateScrollEffects();
    window.addEventListener("scroll", updateScrollEffects, { passive: true });
    window.addEventListener("resize", updateScrollEffects);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateScrollEffects);
      window.removeEventListener("resize", updateScrollEffects);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return <div className="scroll-progress" aria-hidden="true" />;
}
