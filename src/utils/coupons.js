// Frontend-only coupon rules (demo). No server validation.
export const COUPONS = [
  {
    code: "WELCOME10",
    type: "percent",
    value: 10,
    maxDiscount: 500,
    minSubtotal: 499,
    description: "10% off up to ₹500 on orders above ₹499",
  },
  {
    code: "STYLE20",
    type: "percent",
    value: 20,
    maxDiscount: 1000,
    minSubtotal: 1999,
    description: "20% off up to ₹1,000 on orders above ₹1,999",
  },
  {
    code: "FLAT150",
    type: "flat",
    value: 150,
    maxDiscount: 150,
    minSubtotal: 1299,
    description: "Flat ₹150 off on orders above ₹1,299",
  },
  {
    code: "FREESHIP",
    type: "shipping",
    value: 0,
    maxDiscount: 0,
    minSubtotal: 0,
    description: "Free shipping on any order",
  },
];

export const evaluateCoupon = (rawCode, subtotal) => {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return { valid: false, message: "Enter a coupon code." };

  const coupon = COUPONS.find((item) => item.code === code);
  if (!coupon) return { valid: false, message: "This coupon code is not valid." };

  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      message: `Add ₹${(coupon.minSubtotal - subtotal).toLocaleString("en-IN")} more to use ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.type === "percent") {
    discount = Math.min(coupon.maxDiscount, Math.round((subtotal * coupon.value) / 100));
  } else if (coupon.type === "flat") {
    discount = Math.min(coupon.value, subtotal);
  }

  return {
    valid: true,
    code: coupon.code,
    discount,
    freeShipping: coupon.type === "shipping",
    message: `${coupon.code} applied successfully.`,
  };
};
