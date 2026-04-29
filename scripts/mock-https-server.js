const fs = require('fs');
const https = require('https');

const certDir = process.env.CERT_DIR || 'certs';
const port = Number(process.env.PORT || 8443);
const requireClientCert = process.env.REQUIRE_CLIENT_CERT !== 'false';

const options = {
  key: fs.readFileSync(`${certDir}/server.key.pem`),
  cert: fs.readFileSync(`${certDir}/server.cert.pem`),
  ca: fs.readFileSync(`${certDir}/ca.cert.pem`),
  requestCert: true,
  rejectUnauthorized: requireClientCert,
};

const server = https.createServer(options, (req, res) => {
  const peer = req.socket.getPeerCertificate();
  const hasClientCert = req.client.authorized || (!!peer && Object.keys(peer).length > 0);

  if (requireClientCert && !req.client.authorized) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'Client certificate required or invalid' }));
    return;
  }

  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, mode: requireClientCert ? 'mTLS' : 'TLS', hasClientCert }));
    return;
  }

  if (req.url === '/echo' && req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      let json;
      try {
        json = raw ? JSON.parse(raw) : null;
      } catch (_e) {
        json = { _raw: raw };
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          method: req.method,
          path: req.url,
          hasClientCert,
          body: json,
        })
      );
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: false, error: 'Not found', path: req.url }));
});

server.listen(port, () => {
  console.log(`Mock HTTPS server on https://localhost:${port}`);
  console.log(`Client cert required: ${requireClientCert}`);
  console.log('Routes: GET /health, POST /echo');
});
