import { useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./NotFound.module.scss";

export default function NotFound() {
  useEffect(() => {
    const previous = document.title;
    const title = "404 | Page not found | Dallas Trading";
    document.title = title;
    return () => { if (document.title === title) document.title = previous; };
  }, []);

  return (
    <main className={styles.missing}>
      <svg viewBox="0 0 460 166" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="24" strokeLinejoin="round">
        <path d="M81 22 23 103H128 M101 43V151 M389 22 331 103H436 M409 43V151" />
        <rect x="176" y="19" width="108" height="128" rx="54" />
        <path stroke="#ed2939" strokeWidth="7" strokeLinecap="round" d="M240 55 214 87H242L220 112" />
      </svg>
      <h1><span>404 · </span>Page not found</h1>
      <p>The page you’re looking for may have moved or the link may be incorrect.</p>
      <div>
        <Link to="/home">Back to Home</Link>
        <Link to="/our-products">Browse Products</Link>
      </div>
    </main>
  );
}
