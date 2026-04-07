const express = require("express");
const db = require("../db/db");
const auth = require("../middleware/auth");
const { v4: uuid } = require("uuid");

const router = express.Router();

router.get("/", auth, (req, res) => {
  res.json(db.products);
});

router.get("/:id", (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Produto não encontrado" });
  res.json(product);
});

router.post("/", auth, (req, res) => {
  const { name, price, image_url } = req.body;

  const product = {
    id: uuid(),
    name,
    price: parseFloat(price),
    image_url: image_url || null,
    slug: name.toLowerCase().replace(/\s/g, "-")
  };

  db.products.push(product);
  res.json(product);
});

router.put("/:id", auth, (req, res) => {
  const { id } = req.params;
  const { name, price, image_url } = req.body;

  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: "Produto não encontrado" });

  db.products[index] = {
    ...db.products[index],
    name,
    price: parseFloat(price),
    image_url: image_url || null,
    slug: name.toLowerCase().replace(/\s/g, "-")
  };

  res.json(db.products[index]);
});

router.delete("/:id", auth, (req, res) => {
  const { id } = req.params;
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: "Produto não encontrado" });

  db.products.splice(index, 1);
  res.json({ success: true });
});

module.exports = router;
