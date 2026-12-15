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

export default function HeroCarouselBlock({ slides = [] }: Props) {
  const [current, setCurrent] = useState(0);
  const [waitAgain, setWaitAgain] = useState(false);

  const next = useCallback(() => {
    if (!slides.length) return;
    setCurrent((c) => (c === slides.length - 1 ? 0 : c + 1));
  }, [slides.length]);

  const prev = useCallback(() => {
    if (!slides.length) return;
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
          Add slides using the right panel →
        </div>
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div className={styles.parent}>
      <div className={styles.card}>
        <div className={styles.slide} key={current}>
          {/* Text side */}
          <div className={styles.textSide}>
            {slide.rank && <h1 className={styles.rank}>{slide.rank}</h1>}
            <h3 className={styles.company}>{slide.company}</h3>
            <h4 className={styles.info}>{slide.info}</h4>
            {slide.extraText && <h5 className={styles.extraText}>{slide.extraText}</h5>}
            <div className={styles.ctaButtons}>
              <a href="/contact-us" className={styles.primaryCta}>Get a Quote</a>
              <a href="/DALLAS CATALOGUE & COMPANY PROFILE.pdf" download className={styles.secondaryCta}>
                Download Catalogue
              </a>
            </div>
          </div>

          {/* Image side */}
          <div className={styles.imageWrapper}>
            {slide.imageUrl ? (
              <img src={slide.imageUrl} alt={slide.company} className={styles.imageSide} />
            ) : (
              <div className={styles.imagePlaceholder}>No image set — paste URL in right panel</div>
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
              onClick={() => { setWaitAgain(true); setCurrent(i); }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
