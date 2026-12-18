import { responsiveImage } from "./responsiveImage";
import React from "react";
import styles from "./TributeSectionBlock.module.scss";

export type TributeParagraph = { text: string };

interface Props {
  heading: string;
  photoUrl: string;
  photoAlt: string;
  paragraphs: TributeParagraph[];
}

export default function TributeSectionBlock({
  heading = "A TRIBUTE OF RESPECT",
  photoUrl = "",
  photoAlt = "",
  paragraphs = [],
}: Props) {
  return (
    <div className={styles.tributeContainer}>
      <div className={styles.inner}>
        {photoUrl ? (
          <img {...responsiveImage(photoUrl)} loading="lazy" decoding="async" className={styles.photo} src={photoUrl} alt={photoAlt} />
        ) : (
          <div className={styles.photoPlaceholder}>Add photo URL in editor</div>
        )}
        <div className={styles.content}>
          <h2 className={styles.heading}>{heading}</h2>
          {paragraphs.map((p, i) => (
            <p key={i} className={styles.text}>{p.text}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
