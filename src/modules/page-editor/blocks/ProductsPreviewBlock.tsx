import React, { useEffect } from "react";
import { useCategories } from "./CategoryPicker";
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
  source?: "category" | "custom";
};

interface Props {
  buttonLabel: string;
  products: ProductCard[];
  firstFour?: boolean;
}

export default function ProductsPreviewBlock({ buttonLabel = "View All Products", products = [], firstFour }: Props) {
  const navigate = useNavigate();
  const { categories } = useCategories();
  const cards = firstFour ? (categories ?? []).slice(0, 4).map(c => ({
    linkId: c.id, imageUrl: c.image, altText: c.title, info: c.info,
  })) : products.flatMap(card => {
    if (!categories) return [card];
    const category = categories.find(c => c.id === card.linkId);
    if (!category) return [];
    if (card.source === "custom") return [card];
    return [{ ...card, imageUrl: category.image, altText: category.title, info: category.info }];
  });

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
        {cards.map((product, i) => (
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
            {product.imageUrl && (
              <div className={styles.cardLeft}>
                <img src={product.imageUrl} alt={product.altText || product.info} />
              </div>
            )}
            <div className={styles.cardRight} style={product.imageUrl ? undefined : { width: "100%" }}>
              <strong style={{ color: "#003c75" }}>{product.altText}</strong>
              <p>{product.info}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
