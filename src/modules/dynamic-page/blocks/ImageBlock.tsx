import styles from "./blocks.module.scss";

interface IProps {
  url?: string;
  caption?: string;
}

export default function ImageBlock({ url, caption }: IProps) {
  if (!url) return null;
  return (
    <figure className={styles.imageBlock}>
      <img src={url} alt={caption ?? ""} className={styles.image} />
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
