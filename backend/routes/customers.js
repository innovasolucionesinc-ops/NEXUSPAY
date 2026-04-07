const express = require("express");
const db = require("../db/db");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, (req, res) => {
  const transactions = db.transactions || [];
  
  // Group by phone
  const customerMap = {};
  
  transactions.forEach(tx => {
    const phone = tx.phone || tx.client_phone;
    if (!phone) return;
    
    if (!customerMap[phone]) {
      customerMap[phone] = {
        phone: phone,
        name: tx.name || "Visitante",
        total_spent: 0,
        orders_count: 0,
        last_purchase: tx.timestamp || new Date().toISOString(),
        status: 'active'
      };
    }
    
    // Se for sucesso, somar ao total gasto (assumindo que status success existe)
    if (tx.status === 'success' || tx.status === 'completed' || !tx.status) { // fallback considerativo
       customerMap[phone].total_spent += parseFloat(tx.amount || tx.valor || 0);
    }
    
    customerMap[phone].orders_count += 1;
    
    // Atualizar ultima compra
    if (tx.timestamp && new Date(tx.timestamp) > new Date(customerMap[phone].last_purchase)) {
      customerMap[phone].last_purchase = tx.timestamp;
    }
    // Tentar pegar o nome mais recente caso o Visitante mude
    if (tx.name && tx.name !== "Visitante") {
      customerMap[phone].name = tx.name;
    }
  });

  const customers = Object.values(customerMap);
  res.json(customers);
});

module.exports = router;
