const { v4: uuid } = require("uuid");

const db = {
  users: [
    { id: "1", email: "alexandrewf2@icloud.com", password: "@@Maputo12" }
  ],
  products: [
    { id: uuid(), name: "Garantia de 7 Dias", price: 350.00, slug: "garantia-7-dias", image_url: "https://cdn-icons-png.flaticon.com/512/3502/3502601.png" }
  ],
  transactions: [],
  funnels: [],
  settings: {
    fb_pixel_id: "",
    fb_access_token: "",
    tt_pixel_id: "",
    track_add_to_cart: true,
    track_initiate_checkout: true,
    track_purchase: true,
    // Gateways Nacionais
    e2payments_client_id: "",
    e2payments_client_secret: "",
    e2payments_wallet_id_mpesa: "",
    e2payments_wallet_id_emola: "",
    paytek_api_key: "",
    // Gateways Internacionais
    yoco_secret_key: "",
    yoco_public_key: "",
    payfast_merchant_id: "",
    payfast_merchant_key: "",
    stripe_secret_key: "",
    stripe_publishable_key: "",
    // Rastreio e Push
    utmify_pixel_id: "",
    utmify_api_token: "",
    pushcut_webhook_url: "",
    pushcut_api_key: ""
  }
};

module.exports = db;
