const fs = require('fs');

/**
 * Read certificate/key from either a file path or direct PEM content
 * @param {Object} options - Configuration options
 * @param {string} options.contentKey - Settings key for PEM content (e.g., 'toolHost.tls.cert')
 * @param {string} options.pathKey - Settings key for file path (e.g., 'toolHost.tls.certPath')
 * @param {Object} options.configuration - VS Code configuration object
 * @returns {Buffer|undefined} - Certificate/key as buffer or undefined if not set
 */
function readCertificate({ contentKey, pathKey, configuration }) {
  // Priority: direct PEM content > file path
  const content = configuration.get(contentKey, '');
  if (content && String(content).trim().length > 0) {
    return Buffer.from(String(content).trim());
  }

  const filePath = configuration.get(pathKey, '');
  if (filePath && String(filePath).trim().length > 0) {
    try {
      return fs.readFileSync(String(filePath).trim());
    } catch (error) {
      throw new Error(`Failed to read certificate file at ${filePath}: ${error.message}`);
    }
  }

  return undefined;
}

/**
 * Build URL from base URL and target path
 */
function buildUrl(baseUrl, targetPathOrUrl) {
  const rawTarget = String(targetPathOrUrl || '/').trim();

  if (/^https?:\/\//i.test(rawTarget)) {
    return new URL(rawTarget);
  }

  if (!baseUrl || String(baseUrl).trim().length === 0) {
    throw new Error('Base URL is empty. Set it in VS Code settings.');
  }

  const normalizedPath = rawTarget.startsWith('/') ? rawTarget : `/${rawTarget}`;
  return new URL(normalizedPath, baseUrl);
}

/**
 * Make HTTP/HTTPS request with TLS support
 */
function makeRequest({ method, url, headers, body, timeoutMs, tlsOptions }) {
  const http = require('http');
  const https = require('https');

  const isHttps = url.protocol === 'https:';
  const requestModule = isHttps ? https : http;

  return new Promise((resolve, reject) => {
    const payload = body === undefined ? undefined : JSON.stringify(body);

    const options = {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...headers,
      },
      timeout: timeoutMs,
    };

    if (payload) {
      options.headers['Content-Length'] = Buffer.byteLength(payload);
    }

    if (isHttps && tlsOptions) {
      options.rejectUnauthorized = tlsOptions.rejectUnauthorized;
      if (tlsOptions.cert) options.cert = tlsOptions.cert;
      if (tlsOptions.key) options.key = tlsOptions.key;
      if (tlsOptions.ca) options.ca = tlsOptions.ca;
      if (tlsOptions.passphrase) options.passphrase = tlsOptions.passphrase;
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

/**
 * Build Basic Auth header
 */
function buildBasicAuthHeader(username, apiToken) {
  if (!username || !apiToken) {
    return undefined;
  }
  const credentials = `${String(username).trim()}:${String(apiToken).trim()}`;
  return `Basic ${Buffer.from(credentials).toString('base64')}`;
}

module.exports = {
  readCertificate,
  buildUrl,
  makeRequest,
  buildBasicAuthHeader,
};
