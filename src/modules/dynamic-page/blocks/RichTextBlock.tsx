import { safeHtml } from "../../../utils/safeHtml";
import styles from "./blocks.module.scss";

interface IProps {
  heading?: string;
  content?: string;
}

export default function RichTextBlock({ heading, content }: IProps) {
  return (
    <div className={styles.richTextBlock}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}
      {content && (
        <div
          className={styles.content}
          dangerouslySetInnerHTML={{ __html: safeHtml(content) }}
        />
      )}
    </div>
  );
}
