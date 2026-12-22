
export const initialProducts = [
  // Keep your existing 12 product objects here exactly as provided.
];

const catalog = {
  Men: {
    types: [
      "Cotton Shirt", "Casual Shirt", "Formal Shirt", "Polo T-Shirt",
      "Graphic T-Shirt", "Oversized T-Shirt", "Denim Jacket",
      "Bomber Jacket", "Hoodie", "Sweatshirt", "Jeans",
      "Slim Fit Jeans", "Chinos", "Formal Trousers", "Shorts",
      "Kurta", "Blazer", "Track Pants", "Waistcoat", "Summer Jacket"
    ],
    styles: [
      "Classic", "Premium", "Modern", "Essential", "Urban",
      "Minimal", "Vintage", "Relaxed", "Smart", "Casual",
      "Contemporary", "Streetwear", "Comfort", "Signature",
      "Everyday", "Luxury", "Trendy", "Regular Fit",
      "Slim Fit", "Oversized", "Textured", "Printed",
      "Solid", "Weekend", "Designer"
    ],
    images: [
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1618354691229-88d47f285158?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1622445275576-721325763afe?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85"
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Black", "White", "Blue", "Grey", "Brown", "Navy"],
    basePrice: 699
  },

  Women: {
    types: [
      "Summer Dress", "Maxi Dress", "Midi Dress", "Mini Dress",
      "Casual Top", "Crop Top", "Blouse", "Shirt",
      "T-Shirt", "Sweater", "Cardigan", "Denim Jacket",
      "Jeans", "Wide Leg Pants", "Trousers", "Skirt",
      "Palazzo Pants", "Kurti", "Anarkali Dress", "Jumpsuit"
    ],
    styles: [
      "Elegant", "Classic", "Premium", "Modern", "Floral",
      "Minimal", "Chic", "Vintage", "Trendy", "Essential",
      "Everyday", "Luxury", "Contemporary", "Relaxed",
      "Designer", "Party Wear", "Casual", "Bohemian",
      "Street Style", "Smart", "Signature", "Summer",
      "Comfort", "Urban", "Sophisticated"
    ],
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=85"
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: ["Black", "White", "Pink", "Blue", "Red", "Beige"],
    basePrice: 799
  },

  Unisex: {
    types: [
      "Oversized T-Shirt", "Graphic Tee", "Basic T-Shirt",
      "Hoodie", "Sweatshirt", "Zip Hoodie", "Joggers",
      "Track Pants", "Sneakers", "Canvas Shoes",
      "Denim Jacket", "Bomber Jacket", "Casual Shirt",
      "Sports T-Shirt", "Shorts", "Cap", "Beanie",
      "Windbreaker", "Sweatpants", "Polo T-Shirt"
    ],
    styles: [
      "Classic", "Urban", "Premium", "Minimal", "Streetwear",
      "Essential", "Vintage", "Modern", "Relaxed", "Graphic",
      "Everyday", "Comfort", "Trendy", "Signature",
      "Sporty", "Casual", "Contemporary", "Oversized",
      "Retro", "Designer", "Basic", "Bold",
      "Weekend", "Athletic", "Limited Edition"
    ],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1520975958225-9e3c3c3c3c3c?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85"
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Black", "White", "Grey", "Blue", "Green"],
    basePrice: 599
  },

  Accessories: {
    types: [
      "Baseball Cap", "Leather Bag", "Handbag", "Backpack",
      "Crossbody Bag", "Wallet", "Sunglasses", "Watch",
      "Belt", "Scarf", "Beanie", "Bucket Hat",
      "Tote Bag", "Shoulder Bag", "Clutch Bag",
      "Bracelet", "Necklace", "Ring", "Earrings",
      "Travel Bag"
    ],
    styles: [
      "Classic", "Premium", "Elegant", "Modern", "Minimal",
      "Luxury", "Vintage", "Urban", "Designer", "Essential",
      "Everyday", "Signature", "Contemporary", "Trendy",
      "Sophisticated", "Casual", "Fashion", "Statement",
      "Timeless", "Chic", "Stylish", "Executive",
      "Smart", "Premium Edition", "Exclusive"
    ],
    images: [
      "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85"
    ],
    sizes: ["One Size"],
    colors: ["Black", "White", "Brown", "Beige", "Gold", "Silver"],
    basePrice: 399
  }
};

const categoryLimits = 12;

const existingNames = new Set(
  initialProducts.map(product => product.name.toLowerCase())
);

let nextId = Math.max(
  0,
  ...initialProducts.map(product => Number(product.id) || 0)
) + 1;

const generatedProducts = [];

Object.entries(catalog).forEach(([category, data]) => {
  const existingCount = initialProducts.filter(
    product => product.category === category
  ).length;

  const productsNeeded = Math.max(0, categoryLimits - existingCount);

  let created = 0;

  for (let styleIndex = 0; styleIndex < data.styles.length && created < productsNeeded; styleIndex++) {
    for (let typeIndex = 0; typeIndex < data.types.length && created < productsNeeded; typeIndex++) {
      const name = `${data.styles[styleIndex]} ${data.types[typeIndex]}`;

      if (existingNames.has(name.toLowerCase())) {
        continue;
      }

      existingNames.add(name.toLowerCase());

      const index = created;
      const price = data.basePrice + ((index * 137) % 3500);
      const discount = 200 + ((index * 53) % 900);

      generatedProducts.push({
        id: nextId++,
        name,
        category,
        price,
        originalPrice: price + discount,
        sizes: [...data.sizes],
        colors: [
          data.colors[index % data.colors.length],
          data.colors[(index + 1) % data.colors.length]
        ],
        image: data.images[index % data.images.length],
        rating: Number((3.8 + ((index * 7) % 13) / 10).toFixed(1)),
        reviewCount: 20 + ((index * 17) % 480),
        isNew: index % 5 === 0,
        inStock: index % 17 !== 0
      });

      created++;
    }
  }
});

export const products = [
  ...initialProducts,
  ...generatedProducts
];

export const productCategories = [
  "Men",
  "Women",
  "Unisex",
  "Accessories"
];
