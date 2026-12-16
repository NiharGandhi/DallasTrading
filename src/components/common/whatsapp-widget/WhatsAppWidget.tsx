import React, { useState, useEffect } from "react";
import styles from "./WhatsAppWidget.module.scss";
import { STRAPI_URL } from "../../../services/strapiService";

const FALLBACK_NUMBER = "";
const FALLBACK_MESSAGE = "Hello! I'm interested in Dallas Trading products.";

const WhatsAppWidget: React.FC = () => {
  const [hover, setHover] = useState(false);
  const [config, setConfig] = useState<{ enabled: boolean; number: string; message: string } | null>(null);

  useEffect(() => {
    fetch(`${STRAPI_URL}/api/globals/site-settings`)
      .then((r) => r.json())
      .then((data) => {
        setConfig({
          enabled: data.whatsappEnabled !== false,
          number: data.whatsappNumber || FALLBACK_NUMBER,
          message: data.whatsappMessage || FALLBACK_MESSAGE,
        });
      })
      .catch(() => {
        setConfig({ enabled: true, number: FALLBACK_NUMBER, message: FALLBACK_MESSAGE });
      });
  }, []);

  if (!config || !config.enabled || !config.number) return null;

  const handleClick = () => {
    const url = `https://wa.me/${config.number}?text=${encodeURIComponent(config.message)}`;
    window.open(url, "_blank", "noreferrer");
  };

  return (
    <button
      className={styles.widget}
      onClick={handleClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
    >
      <svg viewBox="0 0 32 32" className={styles.icon}>
        <path
          fill="#fff"
          d="M16.004 0h-.008C7.174 0 0 7.176 0 16.004c0 3.5 1.128 6.744 3.046 9.378L1.054 31.29l6.118-1.958a15.9 15.9 0 008.832 2.666C24.826 31.998 32 24.822 32 15.996 32 7.17 24.826 0 16.004 0zm9.342 22.616c-.396 1.116-1.95 2.042-3.21 2.312-.864.182-1.992.328-5.794-1.246-4.864-2.012-7.998-6.942-8.238-7.264-.232-.322-1.942-2.588-1.942-4.936 0-2.35 1.228-3.502 1.664-3.98.396-.434 1.054-.614 1.682-.614.204 0 .386.01.55.018.436.02.654.044 .942.73.36.856 1.236 3.014 1.344 3.232.108.218.218.512.072.812-.138.308-.262.5-.48.77-.218.272-.428.48-.646.738-.218.246-.446.51-.19.942.256.432 1.14 1.878 2.446 3.044 1.682 1.498 3.098 1.964 3.538 2.182.44.218.694.182.95-.108.258-.29 1.098-1.278 1.39-1.716.29-.44.582-.364.978-.218.398.146 2.526 1.192 2.96 1.408.432.218.722.326.83.508.108.182.108 1.054-.288 2.17z"
        />
      </svg>
      {hover && <span className={styles.tooltip}>Chat with us</span>}
    </button>
  );
};

export default WhatsAppWidget;
