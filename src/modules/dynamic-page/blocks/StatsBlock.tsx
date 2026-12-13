import styles from "./blocks.module.scss";

interface IStat {
  id: number;
  number: string;
  label: string;
}

interface IProps {
  heading?: string;
  stats?: IStat[];
}

export default function StatsBlock({ heading, stats }: IProps) {
  if (!stats?.length) return null;
  return (
    <div className={styles.statsBlock}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}
      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <div key={stat.id} className={styles.statItem}>
            <span className={styles.statNumber}>{stat.number}</span>
            <span className={styles.statLabel}>{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
