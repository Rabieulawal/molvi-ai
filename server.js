require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');

// Import Supabase client
const supabase = require('./supabaseClient');

const app = express();
const PORT = process.env.PORT || 5000;

// --- 🔹 Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- 🔹 Static Files ---
app.use(express.static(__dirname));

// --- 🔹 Main App Routes ---
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

// --- 🔹 AI API (Remains the same) ---
const DEFAULT_KEYS = { gemini: process.env.GEMINI_API_KEY || 'AIzaSyC37n9QrLFEskHClfaWEMOIBX_DWKDqcx8', openai: process.env.OPENAI_API_KEY || '', anthropic: process.env.ANTHROPIC_API_KEY || '', cohere: process.env.COHERE_API_KEY || '', deepseek: process.env.DEEPSEEK_API_KEY || '' };
const AI_PROVIDERS = { 
    gemini: { name: 'Google Gemini', models: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-pro'], endpoint: (model, key) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, buildPayload: (prompt, systemPrompt) => ({ contents: [{ parts: [{ text: `${systemPrompt}\n\n${prompt}` }] }] }), extractText: (data) => data?.candidates?.[0]?.content?.parts?.[0]?.text, headers: (key) => ({ 'Content-Type': 'application/json' }) }, 
    openai: { name: 'OpenAI', models: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'], endpoint: () => 'https://api.openai.com/v1/chat/completions', buildPayload: (prompt, systemPrompt, model) => ({ model: model, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }] }), extractText: (data) => data?.choices?.[0]?.message?.content, headers: (key) => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` }) }, 
    anthropic: { name: 'Anthropic (Claude)', models: ['claude-3-5-sonnet-20240620', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'], endpoint: () => 'https://api.anthropic.com/v1/messages', buildPayload: (prompt, systemPrompt, model) => ({ model: model, system: systemPrompt, messages: [{ role: 'user', content: prompt }], max_tokens: 1024 }), extractText: (data) => data?.content?.[0]?.text, headers: (key) => ({ 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }) }, 
    cohere: { name: 'Cohere', models: ['command-r-plus', 'command-r', 'command-light'], endpoint: () => 'https://api.cohere.com/v1/chat', buildPayload: (prompt, systemPrompt, model) => ({ model: model, preamble: systemPrompt, message: prompt }), extractText: (data) => data?.text, headers: (key) => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` }) }, 
    deepseek: { name: 'DeepSeek', models: ['deepseek-chat', 'deepseek-coder'], endpoint: () => 'https://api.deepseek.com/chat/completions', buildPayload: (prompt, systemPrompt, model) => ({ model: model, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }] }), extractText: (data) => data?.choices?.[0]?.message?.content, headers: (key) => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` }) } 
};
app.post('/api/chat', async (req, res) => { try { const { provider, model, prompt, systemPrompt, userApiKey } = req.body; if (!provider || !model || !prompt || !systemPrompt) { return res.status(400).json({ error: 'Missing required fields: provider, model, prompt, systemPrompt' }); } const providerConfig = AI_PROVIDERS[provider]; if (!providerConfig) { return res.status(400).json({ error: `Invalid provider: ${provider}.` }); } const apiKey = userApiKey || DEFAULT_KEYS[provider]; if (!apiKey) { return res.status(400).json({ error: `API key for ${providerConfig.name} is required.` }); } if (provider === 'gemini' && !userApiKey && model.includes('pro')) { return res.status(400).json({ error: 'Using a Pro model requires your own API key.' }); } const endpoint = providerConfig.endpoint(model, apiKey); const payload = providerConfig.buildPayload(prompt, systemPrompt, model); const headers = providerConfig.headers(apiKey); const response = await fetch(endpoint, { method: 'POST', headers: headers, body: JSON.stringify(payload) }); if (!response.ok) { const errorData = await response.json().catch(() => ({ error: 'Unknown error' })); const errorMessage = errorData.error?.message?.toLowerCase() || ''; const isRateLimit = response.status === 429 || errorMessage.includes('rate limit') || errorMessage.includes('quota exceeded') || errorData.error?.status === 'RESOURCE_EXHAUSTED'; console.error(`AI API Error (${response.status}) for model ${model}:`, errorData.error?.message); return res.status(response.status).json({ error: `AI API Error: ${errorData.error?.message || 'Request failed'}`, isRateLimit: isRateLimit }); } const data = await response.json(); const text = providerConfig.extractText(data); if (!text) { return res.status(500).json({ error: 'Failed to extract response from AI.' }); } res.json({ text }); } catch (error) { console.error('❌ Critical error in /api/chat endpoint:', error); res.status(500).json({ error: `Server error: ${error.message}` }); } });
app.get('/api/providers', (req, res) => { const providers = {}; for (const [key, config] of Object.entries(AI_PROVIDERS)) { providers[key] = { name: config.name, models: config.models, hasDefaultKey: !!DEFAULT_KEYS[key] }; } res.json(providers); });
app.get('/api/health', (req, res) => { res.json({ status: 'ok', timestamp: new Date().toISOString() }); });

// --- 🔑 Admin Auth & JWT Middleware (Remains the same) ---
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(403).json({ error: 'A token is required for authentication' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
  } catch (err) {
    return res.status(401).json({ error: 'Invalid Token' });
  }
  return next();
};

// --- 📖 Supabase Content API (Public) ---
app.get('/api/fiqhs', async (req, res) => {
  const { data, error } = await supabase.from('fiqhs').select('*').order('topic', { ascending: true }).order('created_at', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/api/duas', async (req, res) => {
  const { data, error } = await supabase.from('duas').select('*').order('created_at', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// --- 🔒 Admin API (Protected & Refactored for Supabase) ---
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ username, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '8h' });
    return res.json({ token });
  }
  res.status(401).json({ error: 'Invalid credentials' });
});

// Fiqh CRUD
app.post('/api/fiqhs', verifyToken, async (req, res) => {
  const { data, error } = await supabase.from('fiqhs').insert(req.body).select().single();
  if (error) return res.status(400).json({ error: 'Failed to add Fiqh item', details: error.message });
  res.status(201).json(data);
});

app.put('/api/fiqhs/:id', verifyToken, async (req, res) => {
  const { data, error } = await supabase.from('fiqhs').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: 'Failed to update Fiqh item', details: error.message });
  if (!data) return res.status(404).json({ error: 'Fiqh item not found' });
  res.json(data);
});

app.delete('/api/fiqhs/:id', verifyToken, async (req, res) => {
  const { error } = await supabase.from('fiqhs').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: 'Failed to delete Fiqh item', details: error.message });
  res.json({ message: 'Fiqh item deleted successfully' });
});

// Dua CRUD
app.post('/api/duas', verifyToken, async (req, res) => {
  const { data, error } = await supabase.from('duas').insert(req.body).select().single();
  if (error) return res.status(400).json({ error: 'Failed to add Dua item', details: error.message });
  res.status(201).json(data);
});

app.put('/api/duas/:id', verifyToken, async (req, res) => {
  const { data, error } = await supabase.from('duas').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: 'Failed to update Dua item', details: error.message });
  if (!data) return res.status(404).json({ error: 'Dua item not found' });
  res.json(data);
});

app.delete('/api/duas/:id', verifyToken, async (req, res) => {
  const { error } = await supabase.from('duas').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: 'Failed to delete Dua item', details: error.message });
  res.json({ message: 'Dua item deleted successfully' });
});

// --- 🔹 Start Server ---
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Molvi AI Backend Server running on port ${PORT}`);
  console.log(`🌐 Connected to Supabase project.`);
});
