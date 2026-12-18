import RouteMetadata from "./RouteMetadata";
import BrochureButton from "../common/BrochureButton";
import { Component, Fragment, ReactNode, lazy, Suspense, useEffect, useState } from "react";
import { IHomeProps, IHomeStates } from "./home.constants";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./app-routes";
import styles from "./home.module.scss";
import Header from "../header/header";
import Footer from "../footer/footer";

import { connect } from "react-redux";
import { fetchAsyncSiteSettings } from "../../store/site-settings/siteSettingsSlice";

const Chatbot = lazy(() => import("../common/chatbot/chatbot"));

function DeferredChatbot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);
  return ready ? <Suspense fallback={null}><Chatbot /></Suspense> : null;
}

class Home extends Component<IHomeProps & { fetchAsyncSiteSettings: () => void }, IHomeStates> {
  componentDidMount(): void {
    this.props.fetchAsyncSiteSettings();
  }


  render(): ReactNode {
    return (
      <Fragment>
        <div className={styles.home}>
          <BrowserRouter>
            <RouteMetadata />
            <Header />
            <main className={styles.homeBody}>
              <div className={styles.spaceHeader}></div>
              <BrochureButton className={styles.downloadBtn} />
              <AppRoutes />
            </main>
            <Footer />
            <DeferredChatbot />
          </BrowserRouter>
        </div>
      </Fragment>
    );
  }
}

export default connect(null, { fetchAsyncSiteSettings })(Home);
