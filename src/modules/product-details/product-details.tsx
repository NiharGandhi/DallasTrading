import ProductContent from './ProductContent';
import { STRAPI_URL } from '../../services/strapiService';
import { Component, Fragment, ReactNode } from "react";
import styles from "./product-details.module.scss";
import {
  IProductDetailsProps,
  IProductDetailsStates,
} from "./product-details.constants";
import LightWeightHeading from "../../components/common/headings/lightWeightHeading/lightWeightHeading";
import withRouter from "../../components/common/withRouterComponent/withRouter";
import { connect } from "react-redux";
import { IStore } from "../../utils/models/store.model";
import {
  getProductDetailLoader,
  getProductDetailName,
} from "../../store/product-detail/productDetailActions";
import { fetchAsyncProductDetailData } from "../../store/product-detail/productDetailSlice";
import Details from "./details/details";
import ProductDetailTable from "./productDetailTable/productDetailTable";
import Reviews from "./reviews/reviews";
import BreadCrumb from "../../components/common/breadCrumb/breadCrumb";
import CustomLoader from "../../components/common/loader/loader";
import DetailDescription from "./detailDescription/detailDescription";
import DetailDescriptionAfterTable from "./detailDescriptionAfterTable/detailDescriptionAfterTable";

class ProductDetails extends Component<
  IProductDetailsProps,
  IProductDetailsStates
> {
  componentDidMount(): void {
    window.scrollTo({ top: 0, behavior: "smooth" });
    this.props.fetchAsyncProductDetailData(this.props.router.params.productId);
  }

  componentDidUpdate(prevProps: Readonly<IProductDetailsProps>): void {
    // Check if the product ID in the URL has changed
    const prevProductId = prevProps.router.params.productId;
    const currentProductId = this.props.router.params.productId;

    if (prevProductId !== currentProductId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      this.props.fetchAsyncProductDetailData(currentProductId);
    }
  }

  render(): ReactNode {
    return (
      <div className={styles.productDetailsContainer}>
        <BreadCrumb
          items={[
            { moduleName: "Home", link: "/home" },
            { moduleName: "Our Products", link: "/our-products" },
            {
              moduleName: this.props.product.productCategoryName,
              link: `/our-products/${this.props.router.params.productCategoryId}`,
            },
            { moduleName: this.props.product.productName, link: "" },
          ]}
        />
        <LightWeightHeading headingText1="Product " headingText2="Details" />
        {this.props.loader ? (
          <div className={styles.loaderDiv}>
            <CustomLoader />
          </div>
        ) : this.props.product.page ? (
          <Fragment>
            <ProductContent product={this.props.product.page} base={STRAPI_URL} />
            <Reviews />
          </Fragment>
        ) : (
          <Fragment>
            <Details />
            <DetailDescriptionAfterTable />
            <ProductDetailTable />
            <DetailDescription />
            <Reviews />
          </Fragment>
        )}
      </div>
    );
  }
}

export default connect(
  (state: IStore) => ({
    loader: getProductDetailLoader(state),
    product: getProductDetailName(state),
  }),
  {
    fetchAsyncProductDetailData,
  }
)(withRouter(ProductDetails));
