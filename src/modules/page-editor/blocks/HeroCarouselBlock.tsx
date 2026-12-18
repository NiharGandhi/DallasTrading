import { responsiveImage } from "./responsiveImage";
import BrochureButton from "../../../components/common/BrochureButton";
import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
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

// ── Blinds mask animation (matches original DisplayImage) ───────────────────

const hiddenMask =
  "repeating-linear-gradient(to right, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 40px, rgba(0,0,0,1) 40px, rgba(0,0,0,1) 40px)";
const visibleMask =
  "repeating-linear-gradient(to right, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 0px, rgba(0,0,0,1) 0px, rgba(0,0,0,1) 40px)";

function SlideImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <motion.img
      className={styles.imageSide}
      src={src}
      alt={alt}
      initial={false}
      animate={
        loaded
          ? { WebkitMaskImage: visibleMask, maskImage: visibleMask }
          : { WebkitMaskImage: hiddenMask, maskImage: hiddenMask }
      }
      transition={{ duration: 0.5 }}
      onLoad={() => setLoaded(true)}
    />
  );
}

// ── Main component ──────────────────────────────────────────────────────────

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
          Add slides using the right panel &rarr;
        </div>
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div className={styles.parent}>
      <div className={styles.card}>
        <motion.div
          className={styles.slide}
          key={current}
          initial={current === 0 ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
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
              current === 0 ? (
                <img {...responsiveImage(slide.imageUrl, true)} className={styles.imageSide} src={slide.imageUrl} alt={slide.company}
                  {...{ fetchpriority: "high" }} />
              ) : <SlideImage src={slide.imageUrl} alt={slide.company} />
            ) : (
              <div className={styles.imagePlaceholder}>No image set &mdash; paste URL in right panel</div>
            )}
            <div className={styles.imageOverlay} />
          </div>
        </motion.div>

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
              aria-current={current === i ? "true" : undefined}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
