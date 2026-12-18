import { getContactUsData } from "../../store/contact-us/contactUsSlice";
import { officeFor } from "../../store/site-settings/chrome";
import FacebookIcon from "@mui/icons-material/Facebook";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { Component, ReactNode } from "react";
import { IFooterProps, IFooterStates } from "./footer.constants";
import styles from "./footer.module.scss";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CallIcon from "@mui/icons-material/Call";
import LocalPrintshopIcon from "@mui/icons-material/LocalPrintshop";
import EmailIcon from "@mui/icons-material/Email";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import { connect } from "react-redux";
import { IStore } from "../../utils/models/store.model";

class Footer extends Component<IFooterProps, IFooterStates> {
  render(): ReactNode {
    const { settings, office } = this.props;

    const phone = office?.mobileNo ?? settings?.dubaiPhone ?? "+971 4 363 5500";
    const email = office?.email || settings?.email || "info@dallastrading.net";
    const linkedin = settings?.socialLinks?.linkedin;
    const instagram = settings?.socialLinks?.instagram;

    const contacts = [
      {
        icon: <LocationOnIcon />,
        infoText: office?.address,
      },
      { icon: <CallIcon />, infoText: phone, href: "tel:" + phone.replace(/\s/g, "") },
      { icon: <LocalPrintshopIcon />, infoText: office?.fax },
      { icon: <EmailIcon />, infoText: email, href: "mailto:" + email },
    ];

    const socials = [
      { icon: <LinkedInIcon />, infoText: "LinkedIn", link: linkedin },
      { icon: <InstagramIcon />, infoText: "Instagram", link: instagram },
      { icon: <FacebookIcon />, infoText: "Facebook", link: settings?.socialLinks?.facebook },
      { icon: <YouTubeIcon />, infoText: "YouTube", link: settings?.socialLinks?.youtube },
    ].filter(item => /^https?:\/\//i.test(item.link?.trim() || ""));

    return (
      <div className={styles.footer}>
        <div className={styles.infoList}>
          <div className={styles.contacts}>
            <h3 className={styles.heading}>{settings?.contactsHeading || "Contacts"}</h3>
            <table className={styles.table}>
              <tbody>
                {contacts.filter(item => item.infoText).map((contact, ind) => (
                  <tr key={ind} className={styles.row}>
                    <td className={styles.icon}>{contact.icon}</td>
                    <td className={styles.text}>{contact.href ? <a className={styles.link} href={contact.href}>{contact.infoText}</a> : contact.infoText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {socials.length > 0 && <div className={styles.socials}>
            <h3 className={styles.heading}>{settings?.socialsHeading || "Socials"}</h3>
            <table className={styles.table}>
              <tbody>
                {socials.map((contact, ind) => (
                  <tr key={ind} className={styles.row}>
                    <td className={styles.icon}>{contact.icon}</td>
                    <td className={styles.text}>
                      <a
                        className={styles.link}
                        href={contact.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {contact.infoText}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
          {office?.location && <div className={styles.locate}>
            <h3 className={styles.heading}>{settings?.mapHeading || "Locate Us"}</h3>
            <iframe
              title={office.name}
              src={office.location}
              className={styles.gMap}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>}
        </div>
        <div className={styles.rights}>
          © {new Date().getFullYear()} {settings?.copyrightText || "All Rights Reserved."}
        </div>
      </div>
    );
  }
}

export default connect(
  (state: IStore) => ({ office: officeFor(getContactUsData(state), state.siteSettings.settings?.footerOffice), settings: state.siteSettings.settings })
)(Footer);
