const fs = require('fs');
const http = require('http');
const https = require('https');
const { readCertificate, buildUrl, makeRequest } = require('./commonUtils');

function buildUrlForEndpoint(baseUrl, targetPathOrUrl) {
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
  const baseUrl = configuration.get('toolHost.baseUrl');
  const timeoutMs = Number(configuration.get('toolHost.timeoutMs', 30000));

  const passphrase = configuration.get('toolHost.tls.passphrase', '');
  const rejectUnauthorized = Boolean(configuration.get('toolHost.tls.rejectUnauthorized', true));

  // Build TLS options (support both file paths and direct PEM content)
  const tlsOptions = {
    rejectUnauthorized,
    cert: readCertificate({
      contentKey: 'toolHost.tls.cert',
      pathKey: 'toolHost.tls.certPath',
      configuration,
    }),
    key: readCertificate({
      contentKey: 'toolHost.tls.key',
      pathKey: 'toolHost.tls.keyPath',
      configuration,
    }),
    ca: readCertificate({
      contentKey: 'toolHost.tls.ca',
      pathKey: 'toolHost.tls.caPath',
      configuration,
    }),
    passphrase: passphrase && String(passphrase).trim().length > 0 ? passphrase : undefined,
  };

  const url = buildUrlForEndpoint(baseUrl, path);
  const isHttps = url.protocol === 'https:';

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Unsupported protocol: ${url.protocol}`);
  }

  return makeRequest({
    method,
    url,
    headers: {},
    body,
    timeoutMs,
    tlsOptions: isHttps ? tlsOptions : null,
  });
}

module.exports = {
  callEndpoint,
};
