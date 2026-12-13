import styles from "./blocks.module.scss";

interface ICard {
  id: number;
  title?: string;
  text?: string;
  icon?: string;
}

interface IProps {
  heading?: string;
  cards?: ICard[];
}

export default function CardGridBlock({ heading, cards }: IProps) {
  if (!cards?.length) return null;
  return (
    <div className={styles.cardGridBlock}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}
      <div className={styles.cardGrid}>
        {cards.map((card) => (
          <div key={card.id} className={styles.card}>
            {card.icon && <span className={styles.cardIcon}>{card.icon}</span>}
            {card.title && <h3 className={styles.cardTitle}>{card.title}</h3>}
            {card.text && <p className={styles.cardText}>{card.text}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
