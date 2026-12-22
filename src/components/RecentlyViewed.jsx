import React, { useMemo } from "react";
import ProductCard from "./ProductCard";
import { products } from "../data/products";
import { useShop } from "../context/ShopContext";

const RecentlyViewed = ({ ids, currentId, onClear }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();

  const items = useMemo(
    () =>
      ids
        .filter((id) => String(id) !== String(currentId))
        .map((id) => products.find((p) => String(p.id) === String(id)))
        .filter(Boolean)
        .slice(0, 4),
    [ids, currentId]
  );

  if (items.length === 0) return null;

  return (
    <section className="ss-recent">
      <div className="ss-recent-heading">
        <div>
          <p>PICK UP WHERE YOU LEFT OFF</p>
          <h2>Recently viewed</h2>
        </div>
        <button type="button" onClick={onClear}>Clear history</button>
      </div>

      <div className="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 g-md-4">
        {items.map((product) => (
          <div className="col" key={product.id}>
            <ProductCard
              product={product}
              onAddToCart={addToCart}
              onToggleWishlist={toggleWishlist}
              isWishlisted={isWishlisted(product.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;
