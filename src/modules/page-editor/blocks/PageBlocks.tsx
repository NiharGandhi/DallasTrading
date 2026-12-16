import React from "react";
import { connect } from "react-redux";
import { IStore } from "../../../utils/models/store.model";
import { getContactUsData } from "../../../store/contact-us/contactUsSlice";
import { getOurTeamDetailsData, getOurTeamDetailsLoader } from "../../../store/our-team/ourTeamActions";
import { fetchAsyncOurTeamDetailsData } from "../../../store/our-team/ourTeamSlice";

// Lazy-load the original page components to avoid circular deps
const ContactUs = React.lazy(() => import("../../contact-us/contact-us"));
const OurTeam = React.lazy(() => import("../../our-team-page/our-team"));
const AboutPage = React.lazy(() => import("../../about-page/about-page"));
const Certificates = React.lazy(() => import("../../certificates/certificates"));
const OurProjects = React.lazy(() => import("../../our-projects/our-projects"));
const CareerOpportunities = React.lazy(() => import("../../career-opportunities/career-opportunities"));
const News = React.lazy(() => import("../../news/news"));

const Fallback = () => <div style={{ minHeight: 300, display: "flex", alignItems: "center", justifyContent: "center", color: "#999" }}>Loading...</div>;

// Each block just renders the original page component exactly as-is.
// This ensures the editor preview matches the live site.

export const ContactPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <ContactUs />
  </React.Suspense>
);

export const TeamPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <OurTeam />
  </React.Suspense>
);

export const AboutPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <AboutPage />
  </React.Suspense>
);

export const CertificatesPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <Certificates />
  </React.Suspense>
);

export const ProjectsPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <OurProjects />
  </React.Suspense>
);

export const CareersPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <CareerOpportunities />
  </React.Suspense>
);

export const NewsPageBlock: React.FC = () => (
  <React.Suspense fallback={<Fallback />}>
    <News />
  </React.Suspense>
);
