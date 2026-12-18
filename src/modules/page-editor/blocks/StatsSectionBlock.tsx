import React from "react";
import CountUp from "react-countup";
import styles from "./StatsSectionBlock.module.scss";

export type StatItem = { count: number; suffix: string; label: string };

interface Props {
  heading: string;
  stats: StatItem[];
}

export default function StatsSectionBlock({ heading = "About Us", stats = [] }: Props) {
  // Split stats into two columns of 2 (matching original layout)
  const col1 = stats.slice(0, 2);
  const col2 = stats.slice(2, 4);

  return (
    <div className={styles.aboutUsContainer}>
      <div className={styles.underlinedHeading}>
        <h2>{heading}</h2>
      </div>
      <div className={styles.aboutData}>
        <div className={styles.col1}>
          {col1.map((s, i) => (
            <div key={i} className={styles.data}>
              <div className={styles.numbers}>
                <CountUp enableScrollSpy scrollSpyOnce end={s.count} duration={1.2} />
                {s.suffix}
              </div>
              <div className={styles.info}>{s.label}</div>
            </div>
          ))}
        </div>
        <div className={styles.col2}>
          {col2.map((s, i) => (
            <div key={i} className={styles.data}>
              <div className={styles.numbers}>
                <CountUp enableScrollSpy scrollSpyOnce end={s.count} duration={1.2} />
                {s.suffix}
              </div>
              <div className={styles.info}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
