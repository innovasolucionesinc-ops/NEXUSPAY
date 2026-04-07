const express = require("express");
const { createPayment, getTransactionsHistory } = require("../services/paymentService");
const db = require("../db/db");

const router = express.Router();

router.post("/create", async (req, res) => {
  try {
    // Parâmetros extraídos do Checkout Final do Cliente
    const { phone, amount, reference, method, gateway, token } = req.body;

    // Dispara a requisição C2B dinâmica baseada no Checkout
    const payment = await createPayment({ phone, amount, reference, method, gateway, token });
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: "Falha ao processar o pagamento", details: error.message });
  }
});

// Retorna todas as transações oficiais da plataforma
router.get("/transactions", async (req, res) => {
  try {
    // Permite buscar Mpesa ou Emola com ?method=emola
    const method = req.query.method || 'mpesa';
    const history = await getTransactionsHistory(method);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: "Falha ao buscar as transações na API" });
  }
});

// O banco local de transações que processamos
router.get("/local-transactions", (req, res) => {
  res.json(db.transactions);
});

module.exports = router;
