const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../db/db");

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = db.users.find(
    u => u.email === email && u.password === password
  );

  if (!user) return res.status(401).json({ error: "Invalid" });

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  res.json({ token });
});

module.exports = router;
