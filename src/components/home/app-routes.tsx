import NotFound from "../../modules/dynamic-page/NotFound";
import { Component, ReactNode } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "../../modules/home-page/home-page";
import ProductsCategoryList from "../../modules/products-category-list/products-category-list";
import ProductList from "../../modules/product-list/product-list";
import ProductDetails from "../../modules/product-details/product-details";
import AboutPage from "../../modules/about-page/about-page";
import Certificates from "../../modules/certificates/certificates";
import OurTeam from "../../modules/our-team-page/our-team";
import CareerOpportunities from "../../modules/career-opportunities/career-opportunities";
import ContactUs from "../../modules/contact-us/contact-us";
import OurProjects from "../../modules/our-projects/our-projects";
import News from "../../modules/news/news";
import NewsDetail from "../../modules/news-detail/news-detail";
import DynamicPageWrapper from "../../modules/dynamic-page/dynamic-page-wrapper";
import PageEditor from "../../modules/page-editor/PageEditor";

interface ICustomRoute {
  id: number;
  path: string;
  element: ReactNode;
}

class AppRoutes extends Component {
  // List of all elements or modules in the web app
  // Define all module paths in this list so next time when we need to add one more module
  // all we need to do is to add one more element in this list
  routeList: Array<ICustomRoute> = [
    { id: 0, path: "", element: <Navigate to="home" replace /> },
    { id: 1, path: "/home", element: <DynamicPageWrapper defaultSlug="home" fallback={<HomePage />} /> },
    { id: 2, path: "/our-products", element: <DynamicPageWrapper defaultSlug="our-products" fallback={<ProductsCategoryList />} /> },
    {
      id: 3,
      path: "/our-products/:productCategoryId",
      element: <ProductList />,
    },
    {
      id: 4,
      path: "/our-products/:productCategoryId/:productId",
      element: <ProductDetails />,
    },
    {
      id: 5,
      path: "/about",
      element: <DynamicPageWrapper defaultSlug="about" fallback={<AboutPage />} />,
    },
    {
      id: 6,
      path: "/certificates",
      element: <DynamicPageWrapper defaultSlug="certificates" fallback={<Certificates />} />,
    },
    {
      id: 7,
      path: "/management",
      element: <DynamicPageWrapper defaultSlug="management" fallback={<OurTeam />} />,
    },
    {
      id: 8,
      path: "/our-projects",
      element: <DynamicPageWrapper defaultSlug="our-projects" fallback={<OurProjects />} />,
    },
    {
      id: 9,
      path: "/career-opportunities",
      element: <DynamicPageWrapper defaultSlug="career-opportunities" fallback={<CareerOpportunities />} />,
    },
    {
      id: 10,
      path: "/contact-us",
      element: <DynamicPageWrapper defaultSlug="contact-us" fallback={<ContactUs />} />,
    },
    {
      id: 11,
      path: "/news",
      element: <DynamicPageWrapper defaultSlug="news" fallback={<News />} />,
    },
    {
      id: 12,
      path: "/news/:newsId",
      element: <NewsDetail />,
    },
    {
      id: 13,
      path: "/:slug",
      element: <DynamicPageWrapper />,
    },
    { id: 14, path: "/editor", element: <PageEditor /> },
    { id: 15, path: "/editor/:slug", element: <PageEditor /> },
  ];
  render(): ReactNode {
    return (
      <Routes>
        <Route path="*" element={<NotFound />} />
        <Route path="/about-us" element={<Navigate replace to="/about" />} />
        <Route path="/products" element={<Navigate replace to="/our-products" />} />
        <Route path="/our-products/industrial-cable-glands" element={<Navigate replace to="/our-products/industrial_cable_glands" />} />
        <Route path="/our-products/industrial-cable-glands/a1a2-cable-gland" element={<Navigate replace to="/our-products/industrial_cable_glands/A1A2_Cable_Gland" />} />
        <Route path="/our-products/pvc_conduits/pvc_conduits_product" element={<Navigate replace to="/our-products/pvc_conduits/PVC_Conduits" />} />
        <Route path="/our-products/industrial_fans/industrial_fans_product" element={<Navigate replace to="/our-products/industrial_fans/Industrial_Fans" />} />
        <Route path="/our-products/industrial_cable_glands/E1W_Cable_Gland_Elite" element={<Navigate replace to="/our-products/industrial_cable_glands/E1W_Cable_Gland" />} />
        <Route path="/our-products/industrial_cable_glands/CW_Cable_Gland_Elite" element={<Navigate replace to="/our-products/industrial_cable_glands/CW_Cable_Gland" />} />
        <Route path="/our-products/industrial_cable_glands/BW_Cable_Glands_Hex" element={<Navigate replace to="/our-products/industrial_cable_glands/BW_Cable_Glands" />} />
        <Route path="/our-products/industrial_cable_glands/BW_Cable_Gland_Elite" element={<Navigate replace to="/our-products/industrial_cable_glands/BW_Cable_Gland" />} />
        <Route path="/our-products/industrial_cable_glands/A1A2_Cable_Glands_Hex" element={<Navigate replace to="/our-products/industrial_cable_glands/A1A2_Cable_Glands" />} />
        {/* iterate over the list of routes */}
        {this.routeList.map((route) => (
          <Route key={route.id} path={route.path} element={route.element} />
        ))}
      </Routes>
    );
  }
}

export default AppRoutes;
