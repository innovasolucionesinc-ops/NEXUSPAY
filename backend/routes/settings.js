const express = require("express");
const db = require("../db/db");
const auth = require("../middleware/auth");

const router = express.Router();

// Get settings (sem credenciais sensíveis no frontend)
router.get("/", auth, (req, res) => {
  res.json(db.settings);
});

// Update pixel/tracking settings
router.post("/", auth, (req, res) => {
  const { 
    fb_pixel_id, 
    fb_access_token, 
    tt_pixel_id, 
    track_add_to_cart, 
    track_initiate_checkout, 
    track_purchase 
  } = req.body;

  db.settings = {
    ...db.settings,
    fb_pixel_id: fb_pixel_id !== undefined ? fb_pixel_id : db.settings.fb_pixel_id,
    fb_access_token: fb_access_token !== undefined ? fb_access_token : db.settings.fb_access_token,
    tt_pixel_id: tt_pixel_id !== undefined ? tt_pixel_id : db.settings.tt_pixel_id,
    track_add_to_cart: track_add_to_cart !== undefined ? track_add_to_cart : db.settings.track_add_to_cart,
    track_initiate_checkout: track_initiate_checkout !== undefined ? track_initiate_checkout : db.settings.track_initiate_checkout,
    track_purchase: track_purchase !== undefined ? track_purchase : db.settings.track_purchase
  };

  res.json(db.settings);
});

// Guardar credenciais de integração (gateways + ferramentas)
router.post("/integrations", auth, (req, res) => {
  const {
    // E2Payments
    e2payments_client_id,
    e2payments_client_secret,
    e2payments_wallet_id_mpesa,
    e2payments_wallet_id_emola,
    // PayTek
    paytek_api_key,
    // Yoco
    yoco_secret_key,
    yoco_public_key,
    // PayFast
    payfast_merchant_id,
    payfast_merchant_key,
    // Stripe
    stripe_secret_key,
    stripe_publishable_key,
    // Utmify
    utmify_pixel_id,
    utmify_api_token,
    // Pushcut
    pushcut_webhook_url,
    pushcut_api_key
  } = req.body;

  // Atualizar apenas os campos fornecidos (não sobrescrever os outros)
  if (e2payments_client_id !== undefined) db.settings.e2payments_client_id = e2payments_client_id;
  if (e2payments_client_secret !== undefined) db.settings.e2payments_client_secret = e2payments_client_secret;
  if (e2payments_wallet_id_mpesa !== undefined) db.settings.e2payments_wallet_id_mpesa = e2payments_wallet_id_mpesa;
  if (e2payments_wallet_id_emola !== undefined) db.settings.e2payments_wallet_id_emola = e2payments_wallet_id_emola;
  if (paytek_api_key !== undefined) db.settings.paytek_api_key = paytek_api_key;
  if (yoco_secret_key !== undefined) db.settings.yoco_secret_key = yoco_secret_key;
  if (yoco_public_key !== undefined) db.settings.yoco_public_key = yoco_public_key;
  if (payfast_merchant_id !== undefined) db.settings.payfast_merchant_id = payfast_merchant_id;
  if (payfast_merchant_key !== undefined) db.settings.payfast_merchant_key = payfast_merchant_key;
  if (stripe_secret_key !== undefined) db.settings.stripe_secret_key = stripe_secret_key;
  if (stripe_publishable_key !== undefined) db.settings.stripe_publishable_key = stripe_publishable_key;
  if (utmify_pixel_id !== undefined) db.settings.utmify_pixel_id = utmify_pixel_id;
  if (utmify_api_token !== undefined) db.settings.utmify_api_token = utmify_api_token;
  if (pushcut_webhook_url !== undefined) db.settings.pushcut_webhook_url = pushcut_webhook_url;
  if (pushcut_api_key !== undefined) db.settings.pushcut_api_key = pushcut_api_key;

  console.log("==> Credenciais de integração atualizadas no sistema.");
  res.json({ success: true, message: "Integração guardada com sucesso!" });
});

const paymentService = require("../services/paymentService");

// Testar credenciais (M-Pesa / E-Mola)
router.post("/test-credentials", auth, async (req, res) => {
  try {
    // Tenta obter um token usando as credenciais atuais
    const token = await paymentService.getAccessToken();
    if (token) {
      res.json({ success: true, message: "Conectado com sucesso!" });
    }
  } catch (error) {
    res.status(401).json({ success: false, message: "Credenciais inválidas ou serviço indisponível." });
  }
});

// Testar credenciais (Yoco)
router.post("/test-yoco", auth, async (req, res) => {
  try {
    await paymentService.testYocoConnection();
    res.json({ success: true, message: "Yoco conectada com sucesso!" });
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
});

module.exports = router;
