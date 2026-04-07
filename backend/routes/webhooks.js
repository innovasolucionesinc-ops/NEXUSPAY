const express = require("express");
const db = require("../db/db");

const router = express.Router();

router.post("/payment", (req, res) => {
  const { transactionId, status } = req.body;

  const tx = db.transactions.find(t => t.id === transactionId);
  if (tx) tx.status = status;

  res.json({ ok: true });
});

module.exports = router;
