const fs = require('fs');
const http = require('http');
const https = require('https');

function readIfSet(pathValue) {
  if (!pathValue || String(pathValue).trim().length === 0) {
    return undefined;
  }
  return fs.readFileSync(String(pathValue).trim());
}

function buildUrl(baseUrl, targetPathOrUrl) {
  const rawTarget = String(targetPathOrUrl || '/').trim();

  if (/^https?:\/\//i.test(rawTarget)) {
    return new URL(rawTarget);
  }

  if (!baseUrl || String(baseUrl).trim().length === 0) {
    throw new Error('toolHost.baseUrl is empty. Set it in VS Code settings.');
  }

  const normalizedPath = rawTarget.startsWith('/') ? rawTarget : `/${rawTarget}`;
  return new URL(normalizedPath, baseUrl);
}

function callEndpoint({ method, path, body, configuration }) {
  const baseUrl = configuration.get('baseUrl');
  const timeoutMs = Number(configuration.get('timeoutMs', 30000));

  const certPath = configuration.get('tls.certPath', '');
  const keyPath = configuration.get('tls.keyPath', '');
  const passphrase = configuration.get('tls.passphrase', '');
  const caPath = configuration.get('tls.caPath', '');
  const rejectUnauthorized = Boolean(configuration.get('tls.rejectUnauthorized', true));

  const url = buildUrl(baseUrl, path);
  const isHttps = url.protocol === 'https:';

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Unsupported protocol: ${url.protocol}`);
  }

  const requestModule = isHttps ? https : http;

  return new Promise((resolve, reject) => {
    const payload = body === undefined ? undefined : JSON.stringify(body);

    const options = {
      method,
      headers: {
        Accept: 'application/json, text/plain, */*',
      },
      timeout: timeoutMs,
    };

    if (payload) {
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(payload);
    }

    if (isHttps) {
      options.rejectUnauthorized = rejectUnauthorized;
      options.cert = readIfSet(certPath);
      options.key = readIfSet(keyPath);
      options.ca = readIfSet(caPath);
      if (passphrase && String(passphrase).trim().length > 0) {
        options.passphrase = passphrase;
      }
    }

    const req = requestModule.request(url, options, (res) => {
      const chunks = [];

      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');

        resolve({
          statusCode: res.statusCode,
          statusMessage: res.statusMessage,
          headers: res.headers,
          bodyText: raw,
        });
      });
    });

    req.on('timeout', () => {
      req.destroy(new Error(`Request timed out after ${timeoutMs}ms`));
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (payload) {
      req.write(payload);
    }

    req.end();
  });
}

module.exports = {
  callEndpoint,
};
