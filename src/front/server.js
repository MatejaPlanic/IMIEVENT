// server.js
const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');
const history = require('connect-history-api-fallback');

const app = express();
const PORT = 11031;

// 1) Proxy API ka .NET (11032)
app.use('/api', createProxyMiddleware({
  target: 'http://127.0.0.1:11032',
  changeOrigin: true,
}));

// 2) Proxy za SignalR HUB-ove (/hubs/*) sa WS podrškom
app.use('/hubs', createProxyMiddleware({
  target: 'http://127.0.0.1:11032',
  changeOrigin: true,
  ws: true,
}));

// 3) Statika iz React build-a (stavi ovo iznad history middleware-a)
const buildDir = path.join(__dirname, 'build');
app.use(express.static(buildDir));

// 4) SPA history fallback (NE diraj /api ni /hubs)
app.use(history({
  verbose: false,
  rewrites: [
    // Ukloni /api i /hubs, jer ih već proxy-uješ
    // Ostavi samo ako imaš slične putanje koje ne proxy-uješ
    {
      from: /^\/(omiljeni-dogadjaji|notifikacije|verify|.*)$/,
      to: '/index.html',
    },
  ],
}));

// 5) (Opciona) eksplicitna fallback ruta
app.get('*', (_req, res) => {
  res.sendFile(path.join(buildDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Frontend na http://softeng.pmf.kg.ac.rs:${PORT}`);
});