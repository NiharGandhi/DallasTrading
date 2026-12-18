import { Component, ReactNode } from "react";
import styles from "./shadowHeading.module.scss";
import {
  IShadowHeadingProps,
  IShadowHeadingStates,
} from "./shadowHeading.constants";

class ShadowHeading extends Component<
  IShadowHeadingProps,
  IShadowHeadingStates
> {
  render(): ReactNode {
    const Heading = this.props.section ? "h2" : "h1";
    return (
      <div className={styles.headingBox}>
        <Heading className={styles.heading}>
          <span className={styles.headingText1}>{this.props.headingText1}</span>{" "}
          <span className={styles.headingText2}>{this.props.headingText2}</span>
        </Heading>
        {this.props.backShadowHeading === false ? null : (
          <div aria-hidden="true" className={styles.shadowHeading}>
            {this.props.headingText1} {this.props.headingText2}
          </div>
        )}
      </div>
    );
  }
}

export default ShadowHeading;
