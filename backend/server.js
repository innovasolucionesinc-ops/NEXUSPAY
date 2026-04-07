require("dotenv").config({ override: true });
const express = require("express");
const cors = require("cors");

const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// 1. Rotas da API
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/payments", require("./routes/payments"));
app.use("/api/webhook", require("./routes/webhooks"));
app.use("/api/sales", require("./routes/sales"));
app.use("/api/settings", require("./routes/settings"));
app.use("/api/funnels", require("./routes/funnels"));
app.use("/api/customers", require("./routes/customers"));

// 2. Servir Ficheiros Estáticos do Frontend (React)
app.use(express.static(path.join(__dirname, "public")));

// 3. Suporte para SPA (Entrega index.html para qualquer rota não-API)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on " + PORT));

module.exports = app;
