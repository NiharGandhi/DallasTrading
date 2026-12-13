import React, { useEffect } from "react";
import Aos from "aos";
import "aos/dist/aos.css";
import { useNavigate } from "react-router-dom";
import ShadowHeading from "../../../components/common/headings/shadowHeading/shadowHeading";
import styles from "./ProductsPreviewBlock.module.scss";

export type ProductCard = {
  imageUrl: string;
  altText: string;
  info: string;
  linkId: string;
};

interface Props {
  buttonLabel: string;
  products: ProductCard[];
}

export default function ProductsPreviewBlock({ buttonLabel = "View All Products", products = [] }: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    Aos.init();
  }, []);

  return (
    <div className={styles.ourProducts}>
      <div className={styles.heading}>
        <div className={styles.headingText}>
          <ShadowHeading headingText1="Our" headingText2="Products" />
        </div>
        <button className={styles.viewAllBtn} onClick={() => navigate("/our-products")}>
          {buttonLabel}
        </button>
      </div>

      <div className={styles.products}>
        {products.map((product, i) => (
          <div
            key={i}
            className={styles.card}
            data-aos="zoom-in-up"
            data-aos-delay="20"
            data-aos-offset="100"
            data-aos-duration="1000"
            data-aos-once="true"
            onClick={() => navigate(`/our-products/${product.linkId}`)}
          >
            <div className={styles.cardLeft}>
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.altText || product.info} />
              ) : (
                <div style={{ width: "100%", height: 200, background: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center", color: "#ccc", fontSize: 13 }}>
                  No image
                </div>
              )}
            </div>
            <div className={styles.cardRight}>
              <p>{product.info}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
