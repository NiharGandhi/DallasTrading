import NotFound from "./NotFound";
import { Component, ReactNode } from "react";
import React from "react";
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
import HeroCarouselBlock from "../page-editor/blocks/HeroCarouselBlock";
import styles from "./dynamic-page.module.scss";

const PuckRenderer = React.lazy(() => import("../page-editor/PuckRenderer"));

interface IProps {
  slug: string;
  preview?: boolean;
  fallback?: React.ReactNode;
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
    const { page, loading, fallback } = this.props;

    // Puck-built page — render full-width with no chrome
    if (!loading && page?.puckLayout) {
      // Paint the first slide while the remaining CMS blocks download.
      const layout = page.puckLayout;
      const first = layout.content?.[0];
      const root = layout.root?.props;
      if (this.props.slug === "home" && first?.type === "HeroCarousel" &&
          first.props?.slides?.length && !root?.originalDesign && !root?.aboutDesign) {
        return (
          <>
            <div data-page-title={root?.title} style={{ width: "100%", overflowX: "hidden" }}>
              <HeroCarouselBlock slides={first.props.slides} />
            </div>
            <React.Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
              <PuckRenderer data={{ ...layout, content: layout.content.slice(1) }} />
            </React.Suspense>
          </>
        );
      }
      return <React.Suspense fallback={<CustomLoader />}><PuckRenderer data={layout} /></React.Suspense>;
    }

    // No CMS content yet — render the hardcoded fallback component with no
    // outer chrome (the fallback components have their own BreadCrumb/heading)
    if (!loading && fallback && !page?.sections?.length) {
      return <>{fallback}</>;
    }

    if (!loading && !page?.sections?.length) return <NotFound />;

    // CMS sections exist — show standard chrome + sections
    return (
      <div className={styles.dynamicPage}>
        {!loading && page && (
          <>
            <BreadCrumb
              items={[
                { moduleName: "Home", link: "/home" },
                { moduleName: page.title ?? "Page", link: "" },
              ]}
            />
            <ShadowHeading
              headingText1={page.title.split(" ")[0]}
              headingText2={page.title.split(" ").slice(1).join(" ")}
              backShadowHeading={false}
            />
          </>
        )}
        {loading ? (
          <div className={styles.loader}><CustomLoader /></div>
        ) : (
          <div className={styles.content}>
            {page?.sections?.map((section, i) => this.renderSection(section, i))}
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
      loading: state.pages.loading[key] ?? !state.pages.pages[key],
    };
  },
  { fetchAsyncPage }
)(DynamicPage);
