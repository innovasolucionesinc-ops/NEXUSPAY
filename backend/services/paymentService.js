const axios = require('axios');
const db = require("../db/db");
const { v4: uuid } = require("uuid");

const BASE_URL = 'https://mpesaemolatech.com';
const YOCO_API = 'https://payments.yoco.com/api';

let cachedToken = null;
let tokenExpiry = null;

const getHeaders = (extraHeaders = {}) => ({
  'Accept': 'application/json',
  ...extraHeaders
});

// 1. Obter e Cachear Access Token (M-Pesa / e-Mola Tech)
async function getAccessToken() {
  if (cachedToken && tokenExpiry && Date.now() < (tokenExpiry - 30000)) {
    return cachedToken;
  }

  try {
    const cId = process.env.E2_CLIENT_ID?.trim() || db.settings?.e2payments_client_id?.trim();
    const cSecret = process.env.E2_CLIENT_SECRET?.trim() || db.settings?.e2payments_client_secret?.trim();

    if (!cId || !cSecret) {
      console.error("❌ ERRO: Credenciais ausentes no .env e no banco de dados.");
      throw new Error("Credenciais ausentes.");
    }

    console.log(`==> Autenticando em mpesaemolatech.com [ID: ${cId.substring(0, 8)}...]`);

    const response = await axios.post(`${BASE_URL}/oauth/token`, {
      grant_type: 'client_credentials',
      client_id: cId,
      client_secret: cSecret
    }, {
      headers: { ...getHeaders(), 'Content-Type': 'application/json' }
    });

    const accessToken = response.data.access_token || response.data.token;
    if (!accessToken) throw new Error("A API não retornou access_token.");

    cachedToken = `Bearer ${accessToken}`;
    const expiresIn = response.data.expires_in || 3600;
    tokenExpiry = Date.now() + (expiresIn * 1000);

    console.log("✅ Token M-Pesa/e-Mola Tech renovado.");
    return cachedToken;
  } catch (error) {
    const errorData = error.response?.data || error.message;
    console.error('❌ ERRO NA AUTENTICAÇÃO:', errorData);
    throw new Error(JSON.stringify(errorData));
  }
}

// 2. Realizar pagamento
async function createPayment({ phone, amount, reference, method = 'mpesa', gateway = 'e2', successUrl, cancelUrl }) {
  try {
    // --- M-Pesa / e-Mola (via mpesaemolatech.com) ---
    if (gateway === 'e2' || gateway === 'mpesaemolatech') {
      const accessToken = await getAccessToken();
      const cId = process.env.E2_CLIENT_ID?.trim() || db.settings?.e2payments_client_id?.trim();
      const wallet_id = method === 'emola' ? '#993678' : '#993677';
      const endpointType = method === 'emola' ? 'emola-payment' : 'mpesa-payment';
      const ENDPOINT_URL = `${BASE_URL}/v1/c2b/${endpointType}/${wallet_id}`;

      const payload = {
        client_id: cId,
        amount: String(amount).trim(),
        phone: String(phone).trim(),
        reference: reference || 'Pagamento Nexus Pay'
      };

      console.log(`==> Enviando cobrança ${method.toUpperCase()} para ${wallet_id}...`);

      const response = await axios.post(ENDPOINT_URL, payload, {
        headers: {
          ...getHeaders(),
          "Authorization": accessToken,
          "Content-Type": "application/json"
        }
      });

      const transaction = {
        id: uuid(),
        phone,
        amount,
        method,
        gateway: 'mpesaemolatech',
        status: "pending",
        date: new Date().toISOString(),
        gateway_response: response.data
      };

      db.transactions.push(transaction);
      console.log(`✅ Requisição ${method.toUpperCase()} enviada.`);
      return transaction;
    }

    // --- Yoco (Checkout API Nova - Redirecionamento) ---
    else if (gateway === 'yoco') {
      const yocoSecret = process.env.YOCO_SECRET_KEY?.trim() || db.settings?.yoco_secret_key?.trim();
      if (!yocoSecret) throw new Error("Chave Yoco (Secret) ausente no .env/DB.");

      const cleanPrice = parseFloat(amount.toString().replace(/[^0-9.]/g, ''));
      const payload = {
        amount: Math.round(cleanPrice * 100), // em cêntimos
        currency: "ZAR",
        successUrl: successUrl || (process.env.BASE_URL || 'http://localhost:5173') + '/payment-success',
        cancelUrl: cancelUrl || (process.env.BASE_URL || 'http://localhost:5173') + '/payment-cancel',
        metadata: {
          reference: reference || 'Pagamento Nexus Pay',
          source: 'nexus_pay'
        }
      };

      console.log(`==> Criando checkout YOCO de ${cleanPrice} ZAR...`);

      const response = await axios.post(`${YOCO_API}/checkouts`, payload, {
        headers: {
          "Authorization": `Bearer ${yocoSecret}`,
          "Content-Type": "application/json"
        }
      });

      console.log("✅ Checkout Yoco criado! URL:", response.data.redirectUrl);

      const transaction = {
        id: response.data.id || uuid(),
        phone: phone || "Cartão Yoco",
        amount: cleanPrice,
        method: "credit_card",
        gateway: "yoco",
        status: "pending",
        date: new Date().toISOString(),
        gateway_response: response.data,
        redirect_url: response.data.redirectUrl
      };
      db.transactions.push(transaction);
      return transaction;
    }

  } catch (error) {
    const errorMsg = error.response?.data || error.message;
    console.error(`❌ ERRO NO PAGAMENTO ${method?.toUpperCase()}:`, errorMsg);
    throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
  }
}

// 3. Buscar histórico
async function getTransactionsHistory(method = 'mpesa') {
  try {
    const token = await getAccessToken();
    const cId = process.env.E2_CLIENT_ID?.trim() || db.settings?.e2payments_client_id?.trim();
    const ENDPOINT_URL = `${BASE_URL}/v1/payments/${method}/get/all`;

    const response = await axios.post(ENDPOINT_URL, { client_id: cId }, {
      headers: { ...getHeaders(), "Authorization": token }
    });
    return response.data;
  } catch (error) {
    console.error('❌ Erro ao buscar histórico:', error.response?.data || error.message);
    return [];
  }
}

// 4. Testar conexão Yoco (Nova API)
async function testYocoConnection() {
  const yocoSecret = process.env.YOCO_SECRET_KEY?.trim() || db.settings?.yoco_secret_key?.trim();
  if (!yocoSecret) throw new Error("Chave Yoco não fornecida.");

  try {
    console.log("==> Validando Secret Key da Yoco...");
    await axios.post(`${YOCO_API}/checkouts`, {
      amount: 100, // 1 Rand para teste
      currency: "ZAR",
      successUrl: "http://localhost:5173/success",
      cancelUrl: "http://localhost:5173/cancel"
    }, {
      headers: {
        "Authorization": `Bearer ${yocoSecret}`,
        "Content-Type": "application/json"
      }
    });
    console.log("✅ Conexão Yoco OK!");
    return true;
  } catch (error) {
    console.error("❌ Falha na Yoco Key:", error.response?.data || error.message);
    throw new Error("Chave secreta da Yoco inválida.");
  }
}

module.exports = { createPayment, getAccessToken, getTransactionsHistory, testYocoConnection };
