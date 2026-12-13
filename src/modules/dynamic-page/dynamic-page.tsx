import { Component, ReactNode } from "react";
import { connect } from "react-redux";
import { IStore } from "../../utils/models/store.model";
import { fetchAsyncPage } from "../../store/pages/pagesSlice";
import { IPageData } from "../../services/strapiService";
import { setSeoMeta } from "../../utils/seo";
import BreadCrumb from "../../components/common/breadCrumb/breadCrumb";
import ShadowHeading from "../../components/common/headings/shadowHeading/shadowHeading";
import CustomLoader from "../../components/common/loader/loader";
import RichTextBlock from "./blocks/RichTextBlock";
import ImageBlock from "./blocks/ImageBlock";
import CardGridBlock from "./blocks/CardGridBlock";
import StatsBlock from "./blocks/StatsBlock";
import PuckRenderer from "../page-editor/PuckRenderer";
import styles from "./dynamic-page.module.scss";

interface IProps {
  slug: string;
  preview?: boolean;
  page: IPageData | null;
  loading: boolean;
  fetchAsyncPage: (args: { slug: string; preview?: boolean }) => void;
}

class DynamicPage extends Component<IProps> {
  componentDidMount() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    this.props.fetchAsyncPage({ slug: this.props.slug, preview: this.props.preview });
  }

  componentDidUpdate(prev: IProps) {
    if (prev.slug !== this.props.slug) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      this.props.fetchAsyncPage({ slug: this.props.slug, preview: this.props.preview });
    }
    const { page } = this.props;
    if (page && page !== prev.page) {
      setSeoMeta(page.seoTitle || page.title, page.seoDescription);
    }
  }

  renderSection(section: any, index: number) {
    switch (section.__component) {
      case "sections.rich-text-block":
        return <RichTextBlock key={index} heading={section.heading} content={section.content} />;
      case "sections.image-block":
        return <ImageBlock key={index} url={section.url} caption={section.caption} />;
      case "sections.card-grid-block":
        return <CardGridBlock key={index} heading={section.heading} cards={section.cards} />;
      case "sections.stats-block":
        return <StatsBlock key={index} heading={section.heading} stats={(section as any).stats} />;
      default:
        return null;
    }
  }

  render(): ReactNode {
    const { page, loading } = this.props;

    return (
      <div className={styles.dynamicPage}>
        <BreadCrumb
          items={[
            { moduleName: "Home", link: "/home" },
            { moduleName: page?.title ?? "Page", link: "" },
          ]}
        />
        {page && (
          <ShadowHeading
            headingText1={page.title.split(" ")[0]}
            headingText2={page.title.split(" ").slice(1).join(" ")}
            backShadowHeading={false}
          />
        )}
        {loading ? (
          <div className={styles.loader}><CustomLoader /></div>
        ) : page?.puckLayout ? (
          // Page built with the visual editor — render via Puck
          <PuckRenderer data={page.puckLayout} />
        ) : page ? (
          // Page built with Payload blocks — render traditionally
          <div className={styles.content}>
            {page.sections.map((section, i) => this.renderSection(section, i))}
          </div>
        ) : (
          <div className={styles.notFound}>
            <p>Page not found.</p>
          </div>
        )}
      </div>
    );
  }
}

export default connect(
  (state: IStore, ownProps: { slug: string; preview?: boolean }) => {
    const key = ownProps.preview ? `${ownProps.slug}__preview` : ownProps.slug;
    return {
      page: state.pages.pages[key] ?? null,
      loading: state.pages.loading[key] ?? false,
    };
  },
  { fetchAsyncPage }
)(DynamicPage);
