// CONFIG — the only place to edit for links and content.
// shop.provider: "etsy" | "stripe" | "none"
// etsy: set shop.etsyShopUrl; each product may set etsyUrl.
// stripe: each product sets stripeLink (Stripe Payment Link URL).
const SITE = {
  shop: {
    provider: "etsy",
    etsyShopUrl: "https://www.etsy.com/shop/YOUR-SHOP-NAME"
  },
  social: { instagram: "#", facebook: "#", etsy: "#", email: "hello@example.com" },
  products: [
    { name:"Cedar & Moss Soap",       cat:"soaps",   price:9,  meta:"Goat milk · 4.5 oz",       badge:"Bestseller", etsyUrl:"", stripeLink:"" },
    { name:"Huckleberry Bramble Soap",cat:"soaps",   price:9,  meta:"Shea butter · 4.5 oz",     badge:"",           etsyUrl:"", stripeLink:"" },
    { name:"Rainforest Candle",       cat:"candles", price:24, meta:"Soy wax · 8 oz · 45 hr",   badge:"New",        etsyUrl:"", stripeLink:"" },
    { name:"Campfire Tin Candle",     cat:"candles", price:16, meta:"Soy wax · 4 oz travel tin",badge:"",           etsyUrl:"", stripeLink:"" },
    { name:"Fern Print Tote",         cat:"sewing",  price:28, meta:"Canvas · lined",           badge:"",           etsyUrl:"", stripeLink:"" },
    { name:"Linen Cosmetic Pouch",    cat:"sewing",  price:18, meta:"Zippered · 7 in",          badge:"",           etsyUrl:"", stripeLink:"" },
    { name:"Pressed Fern Bookmark",   cat:"crafts",  price:7,  meta:"Real botanicals · laminated",badge:"",         etsyUrl:"", stripeLink:"" },
    { name:"Watercolor Mountain Card",cat:"crafts",  price:6,  meta:"Blank inside · A2",        badge:"",           etsyUrl:"", stripeLink:"" }
  ],
  shows: [
    { month:"Jan", day:18, name:"Winter Makers Market",  where:"Placeholder Grange Hall · City, WA",     hours:"10am – 4pm", url:"#" },
    { month:"Feb", day:8,  name:"Valentine Craft Fair",   where:"Placeholder Community Center · City, WA",hours:"9am – 3pm",  url:"#" },
    { month:"Apr", day:12, name:"Spring Farmers Market",  where:"Placeholder Park · City, WA",            hours:"9am – 2pm",  url:"#" }
  ]
};
