import React from "react";
import ContactUs from "../../contact-us/contact-us";
import OurTeam from "../../our-team-page/our-team";
import AboutPage from "../../about-page/about-page";
import Certificates from "../../certificates/certificates";
import OurProjects from "../../our-projects/our-projects";
import CareerOpportunities from "../../career-opportunities/career-opportunities";
import News from "../../news/news";

// Each block renders the original page component exactly as-is.
// With iframe disabled, these share the app's Redux store and CSS.

export const ContactPageBlock: React.FC = () => <ContactUs />;
export const TeamPageBlock: React.FC = () => <OurTeam />;
export const AboutPageBlock: React.FC = () => <AboutPage />;
export const CertificatesPageBlock: React.FC = () => <Certificates />;
export const ProjectsPageBlock: React.FC = () => <OurProjects />;
export const CareersPageBlock: React.FC = () => <CareerOpportunities />;
export const NewsPageBlock: React.FC = () => <News />;
