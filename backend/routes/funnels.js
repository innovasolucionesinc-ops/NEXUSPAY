const express = require("express");
const db = require("../db/db");
const auth = require("../middleware/auth");
const { v4: uuid } = require("uuid");

const router = express.Router();

// Get funnels
router.get("/", auth, (req, res) => {
  res.json(db.funnels);
});

// GET funnel by slug (Public)
router.get("/by-slug/:slug", (req, res) => {
  const { slug } = req.params;
  const funnel = db.funnels.find(f => f.slug === slug);
  if (!funnel) return res.status(404).json({ error: "Funil não encontrado" });

  const product = db.products.find(p => p.id === funnel.productId);
  res.json({ ...funnel, product });
});

// Create funnel
router.post("/", auth, (req, res) => {
  const { name, productId, slug } = req.body;
  
  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Produto não encontrado" });

  const funnel = {
    id: uuid(),
    name,
    productId,
    productName: product.name,
    productPrice: product.price,
    slug: slug || name.toLowerCase().replace(/\s/g, "-"),
    active: true,
    created_at: new Date().toISOString()
  };

  db.funnels.push(funnel);
  res.json(funnel);
});

// Update funnel
router.put("/:id", auth, (req, res) => {
  const { id } = req.params;
  const { name, productId, slug, active } = req.body;

  const index = db.funnels.findIndex(f => f.id === id);
  if (index === -1) return res.status(404).json({ error: "Funil não encontrado" });

  const product = db.products.find(p => p.id === productId);
  
  db.funnels[index] = {
    ...db.funnels[index],
    name: name || db.funnels[index].name,
    productId: productId || db.funnels[index].productId,
    productName: product ? product.name : db.funnels[index].productName,
    productPrice: product ? product.price : db.funnels[index].productPrice,
    slug: slug || db.funnels[index].slug,
    active: active !== undefined ? active : db.funnels[index].active
  };

  res.json(db.funnels[index]);
});

// Delete funnel
router.delete("/:id", auth, (req, res) => {
  const { id } = req.params;
  const index = db.funnels.findIndex(f => f.id === id);
  if (index === -1) return res.status(404).json({ error: "Funil não encontrado" });

  db.funnels.splice(index, 1);
  res.json({ success: true });
});

module.exports = router;
