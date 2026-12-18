import { getContactUsData } from "../../store/contact-us/contactUsSlice";
import { officeFor, menuLinks } from "../../store/site-settings/chrome";
import { Link, NavLink } from "react-router-dom";
import { Component, Fragment, ReactNode, lazy, Suspense } from "react";
import { IHeaderProps, IHeaderStates } from "./header.constants";
import styles from "./header.module.scss";
import { responsiveImage } from "../../modules/page-editor/blocks/responsiveImage";
import headerLogo from "./../../images/Dallas_logo_2.png";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";

import withRouter from "../common/withRouterComponent/withRouter";
import { connect } from "react-redux";
import { handleSearchValueChange, setSearchResultsDataToInitial, fetchAsyncSearchResultsData } from "../../store/searchResults/searchResultsSlice";
import { IStore } from "../../utils/models/store.model";
import { getSearchValue, getSearchResultsFilterData, getSearchResultsLoader } from "../../store/searchResults/searchResultsActions";
import clipboardCopy from "clipboard-copy";
import { Tooltip } from "@mui/material";

const Menu = lazy(() => import("../menu/menu"));
const SearchModal = lazy(() => import("../common/searchModal"));

class Header extends Component<IHeaderProps, IHeaderStates> {
  constructor(props: IHeaderProps) {
    super(props);
    this.state = {
      width: window.innerWidth,
      isMobileWidth: window.innerWidth <= 576,
      isLargeDevice: window.innerWidth > 1024,
      openMenu: false,
      openSearchModal: false,
      isCopied: false,
    };
    this.handleResize = this.handleResize.bind(this);
    this.copyToClipboard = this.copyToClipboard.bind(this);
  }

  get phone(): string {
    return (this.props.officePhone ?? this.props.settings?.dubaiPhone ?? "+971 4 363 5500").replace(/\s/g, "");
  }

  handleResize() {
    this.setState({
      width: window.innerWidth,
      isMobileWidth: window.innerWidth <= 576,
      isLargeDevice: window.innerWidth > 1024,
    });
  }
  componentDidMount(): void {
    window.addEventListener("resize", this.handleResize);
  }
  componentDidUpdate(
    prevProps: Readonly<IHeaderProps>,
    prevState: Readonly<IHeaderStates>
  ): void {
    if (prevState.width !== this.state.width) {
      this.setState({
        isMobileWidth: this.state.width <= 576,
        isLargeDevice: this.state.width > 1024,
      });
    }
  }
  componentWillUnmount(): void {
    window.removeEventListener("resize", this.handleResize);
  }
  copyToClipboard() {
    clipboardCopy(this.phone)
      .then(() => {
        this.setState({ isCopied: true });
        setTimeout(() => {
          this.setState({ isCopied: false });
        }, 3000);
      })
      .catch((error) => {
        console.error("Failed to copy to clipboard:", error);
      });
  }
  render(): ReactNode {
    const { settings, links } = this.props;

    return (
      <Fragment>
        {this.state.openMenu && <Suspense fallback={null}><Menu menuItems={links} logo={settings?.headerLogo}
          open={this.state.openMenu}
          onClose={() => this.setState({ openMenu: false })}
        /></Suspense>}
        {this.state.openSearchModal && <Suspense fallback={null}><SearchModal
          open={this.state.openSearchModal}
          onClose={() => this.setState({ openSearchModal: false })}
          searchVal={this.props.searchVal}
          searchResults={this.props.searchResults}
          failed={this.props.searchFailed}
          loader={this.props.searchLoader}
          handleSearchValueChange={this.props.handleSearchValueChange}
          setSearchResultsDataToInitial={this.props.setSearchResultsDataToInitial}
          fetchAsyncSearchResultsData={this.props.fetchAsyncSearchResultsData}
          router={this.props.router}
        /></Suspense>}
        <div className={styles.header}>
          <Link to="/home"><img {...responsiveImage(settings?.headerLogo || headerLogo)} sizes="4.5em" width={72} height={72} className={styles.logo} src={settings?.headerLogo || headerLogo} alt="Dallas logo" /></Link>
          {this.state.isLargeDevice && (
            <nav className={styles.navLinks}>
              {links.map(({ id, path, name }) => path.startsWith("/") ?
                <NavLink key={id} to={path} className={({ isActive }) => isActive ? styles.navLink + " " + styles.active : styles.navLink}>{name}</NavLink>
                : <a key={id} href={path} className={styles.navLink}>{name}</a>)}
            </nav>
          )}

          <div className={styles.rightSection}>
            <Tooltip title="Search" arrow>
              <button
                className={styles.searchButton}
                onClick={() => this.setState({ openSearchModal: true })}
                aria-label="Open search"
              >
                <SearchIcon />
              </button>
            </Tooltip>

            <Tooltip
              title={
                <p style={{ fontSize: "0.8rem" }}>
                  {this.state.isCopied
                    ? "Copied"
                    : `Copy to clipboard ${this.phone}`}
                </p>
              }
              arrow
            >
              <button
                className={styles.callUsBtn} aria-label={settings?.callLabel || "Call Us"}
                onClick={() =>
                  this.state.isMobileWidth
                    ? window.open(`tel:${this.phone}`)
                    : this.copyToClipboard()
                }
              >
                {this.state.isMobileWidth ? (
                  <CallOutlinedIcon fontSize="small" />
                ) : (
                  settings?.callLabel || "Call Us"
                )}
              </button>
            </Tooltip>

            {!this.state.isLargeDevice && (
              <button type="button" aria-label="Open menu" className={this.state.isMobileWidth ? styles.mobileToggle : styles.menuButton}
                onClick={() => this.setState({ openMenu: true })}>
                <MenuIcon className={this.state.isMobileWidth ? styles.menuIconMobile : styles.menuIcon} />
              </button>
            )}
          </div>
        </div>
      </Fragment>
    );
  }
}

export default connect(
  (state: IStore) => ({
    searchVal: getSearchValue(state),
    searchResults: getSearchResultsFilterData(state),
    searchFailed: state.searchResults.failed,
    searchLoader: getSearchResultsLoader(state),
    links: menuLinks(state.siteSettings.settings, state.menu.menuItems),
    officePhone: officeFor(getContactUsData(state), state.siteSettings.settings?.headerOffice)?.mobileNo,
    settings: state.siteSettings.settings,
  }),
  { handleSearchValueChange, setSearchResultsDataToInitial, fetchAsyncSearchResultsData }
)(withRouter(Header));
