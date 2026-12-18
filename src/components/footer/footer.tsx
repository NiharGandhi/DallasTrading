import { getContactUsData } from "../../store/contact-us/contactUsSlice";
import { officeFor } from "../../store/site-settings/chrome";
import FacebookIcon from "@mui/icons-material/Facebook";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { Component, ReactNode, useEffect, useRef, useState } from "react";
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

function OfficeMap({ title, url }: { title: string; url: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!frame.current || !window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  return <iframe ref={frame} title={title} src={visible ? url : undefined}
    className={styles.gMap} allowFullScreen referrerPolicy="no-referrer-when-downgrade" />;
}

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
            <h2 className={styles.heading}>{settings?.contactsHeading || "Contacts"}</h2>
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
            <h2 className={styles.heading}>{settings?.socialsHeading || "Socials"}</h2>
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
            <h2 className={styles.heading}>{settings?.mapHeading || "Locate Us"}</h2>
            <OfficeMap title={office.name} url={office.location} />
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
