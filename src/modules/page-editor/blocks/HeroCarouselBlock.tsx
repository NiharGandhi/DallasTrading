import { responsiveImage } from "./responsiveImage";
import BrochureButton from "../../../components/common/BrochureButton";
import React, { useState, useEffect, useCallback } from "react";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import styles from "./HeroCarouselBlock.module.scss";

export type HeroSlide = {
  rank: string;
  company: string;
  info: string;
  extraText: string;
  imageUrl: string;
};

interface Props {
  slides: HeroSlide[];
}

// ── Main component ──────────────────────────────────────────────────────────

export default function HeroCarouselBlock({ slides = [] }: Props) {
  const [current, setCurrent] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [waitAgain, setWaitAgain] = useState(false);

  const next = useCallback(() => {
    if (!slides.length) return;
    setHasNavigated(true);
    setCurrent((c) => (c === slides.length - 1 ? 0 : c + 1));
  }, [slides.length]);

  const prev = useCallback(() => {
    if (!slides.length) return;
    setHasNavigated(true);
    setCurrent((c) => (c === 0 ? slides.length - 1 : c - 1));
  }, [slides.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!waitAgain) next();
      else setWaitAgain(false);
    }, 8000);
    return () => clearInterval(timer);
  }, [next, waitAgain]);

  if (!slides.length) {
    return (
      <div className={styles.parent}>
        <div className={styles.card} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 300, color: "#aaa", fontSize: 16 }}>
          Add slides using the right panel &rarr;
        </div>
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div className={styles.parent}>
      <div className={styles.card}>
        <div key={current} className={`${styles.slide} ${hasNavigated ? styles.animatedSlide : ""}`}>
          {/* Text side */}
          <div className={styles.textSide}>
            {slide.rank && <div className={styles.rank}>{slide.rank}</div>}
            <h1 className={styles.company}>{slide.company}</h1>
            <p className={styles.info}>{slide.info}</p>
            {slide.extraText && <p className={styles.extraText}>{slide.extraText}</p>}
            <div className={styles.ctaButtons}>
              <button
                className={styles.primaryCta}
                onClick={() => { window.location.href = "/contact-us"; }}
              >
                Get a Quote
              </button>
              <BrochureButton className={styles.secondaryCta} hero />
            </div>
          </div>

          {/* Image side — blinds mask reveal */}
          <div className={styles.imageWrapper}>
            {slide.imageUrl ? (
              <img
                {...responsiveImage(slide.imageUrl, true)}
                className={styles.imageSide}
                src={slide.imageUrl}
                alt={slide.company}
                {...(current === 0 ? { fetchpriority: "high" } : {})}
                onLoad={event => {
                  if (current) event.currentTarget.classList.add(styles.reveal);
                }}
              />
            ) : (
              <div className={styles.imagePlaceholder}>No image set &mdash; paste URL in right panel</div>
            )}
            <div className={styles.imageOverlay} />
          </div>
        </div>

        {/* Arrows */}
        <button
          className={styles.btnPrev}
          onClick={() => { setWaitAgain(true); prev(); }}
          aria-label="Previous slide"
        >
          <ArrowBackIosNewIcon />
        </button>
        <button
          className={styles.btnNext}
          onClick={() => { setWaitAgain(true); next(); }}
          aria-label="Next slide"
        >
          <ArrowForwardIosIcon />
        </button>

        {/* Dots */}
        <div className={styles.dots}>
          {slides.map((_, i) => (
            <button
              key={i}
              className={i === current ? styles.dotActive : styles.dot}
              onClick={() => { setWaitAgain(true); if (i !== current) setHasNavigated(true); setCurrent(i); }}
              aria-current={current === i ? "true" : undefined}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
