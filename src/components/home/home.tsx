import BrochureButton from "../common/BrochureButton";
import { Component, Fragment, ReactNode } from "react";
import { IHomeProps, IHomeStates } from "./home.constants";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./app-routes";
import styles from "./home.module.scss";
import Header from "../header/header";
import Footer from "../footer/footer";
import Chatbot from "../common/chatbot/chatbot";
import { connect } from "react-redux";
import { fetchAsyncSiteSettings } from "../../store/site-settings/siteSettingsSlice";

class Home extends Component<IHomeProps & { fetchAsyncSiteSettings: () => void }, IHomeStates> {
  componentDidMount(): void {
    this.props.fetchAsyncSiteSettings();
  }


  render(): ReactNode {
    return (
      <Fragment>
        <div className={styles.home}>
          <BrowserRouter>
            <Header />
            <div className={styles.homeBody}>
              <div className={styles.spaceHeader}></div>
              <BrochureButton className={styles.downloadBtn} />
              <AppRoutes />
            </div>
            <Footer />
            <Chatbot />
          </BrowserRouter>
        </div>
      </Fragment>
    );
  }
}

export default connect(null, { fetchAsyncSiteSettings })(Home);
