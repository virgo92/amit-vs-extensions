const fs = require('fs');
const http = require('http');
const https = require('https');

function readIfSet(pathValue) {
  if (!pathValue || String(pathValue).trim().length === 0) {
    return undefined;
  }
  return fs.readFileSync(String(pathValue).trim());
}

function buildConfluenceUrl(baseUrl, pathname) {
  if (!baseUrl || String(baseUrl).trim().length === 0) {
    throw new Error('confluence.baseUrl is empty. Set it in VS Code settings.');
  }
  const cleanBase = String(baseUrl).trim().replace(/\/$/, '');
  const cleanPath = String(pathname).trim();
  const fullPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return new URL(fullPath, cleanBase + '/');
}

function buildBasicAuthHeader(username, apiToken) {
  if (!username || !apiToken) {
    return undefined;
  }
  const credentials = `${String(username).trim()}:${String(apiToken).trim()}`;
  return `Basic ${Buffer.from(credentials).toString('base64')}`;
}

function makeRequest({ method, url, headers, body, timeoutMs, tlsOptions }) {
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
      options.cert = tlsOptions.cert;
      options.key = tlsOptions.key;
      options.ca = tlsOptions.ca;
      if (tlsOptions.passphrase) {
        options.passphrase = tlsOptions.passphrase;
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

/**
 * Search for a Confluence page by title and retrieve its content
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} Page content and metadata
 */
async function queryConfluence(options) {
  const { pageTitle, configuration } = options;

  const baseUrl = configuration.get('confluence.baseUrl');
  const username = configuration.get('confluence.username');
  const apiToken = configuration.get('confluence.apiToken');
  const timeoutMs = Number(configuration.get('confluence.timeoutMs', 30000));

  const certPath = configuration.get('confluence.tls.certPath', '');
  const keyPath = configuration.get('confluence.tls.keyPath', '');
  const passphrase = configuration.get('confluence.tls.passphrase', '');
  const caPath = configuration.get('confluence.tls.caPath', '');
  const rejectUnauthorized = Boolean(configuration.get('confluence.tls.rejectUnauthorized', true));

  // Build TLS options
  const tlsOptions = {
    rejectUnauthorized,
    cert: readIfSet(certPath),
    key: readIfSet(keyPath),
    ca: readIfSet(caPath),
    passphrase: passphrase && String(passphrase).trim().length > 0 ? passphrase : undefined,
  };

  // Build auth header
  const authHeader = buildBasicAuthHeader(username, apiToken);
  if (!authHeader) {
    throw new Error('confluence.username and confluence.apiToken are required. Set them in VS Code settings.');
  }

  // Step 1: Search for the page
  const searchUrl = buildConfluenceUrl(baseUrl, '/rest/api/content/search');
  const searchQuery = encodeURIComponent(`title ~ "${pageTitle}" AND type = page`);
  searchUrl.search = `?cql=${searchQuery}&expand=body.storage,metadata.labels&limit=1`;

  const searchResult = await makeRequest({
    method: 'GET',
    url: searchUrl,
    headers: { Authorization: authHeader },
    timeoutMs,
    tlsOptions,
  });

  if (searchResult.statusCode !== 200) {
    throw new Error(`Failed to search Confluence: ${searchResult.statusCode} ${searchResult.statusMessage}`);
  }

  let searchData;
  try {
    searchData = JSON.parse(searchResult.bodyText);
  } catch (_err) {
    throw new Error(`Invalid JSON response from Confluence search: ${searchResult.bodyText.slice(0, 200)}`);
  }

  if (!searchData.results || searchData.results.length === 0) {
    return {
      found: false,
      pageTitle,
      message: `No Confluence pages found with title: "${pageTitle}"`,
    };
  }

  const page = searchData.results[0];
  const pageId = page.id;
  const pageUrl = page._links.webui ? baseUrl.replace(/\/$/, '') + page._links.webui : '';

  // Step 2: Retrieve detailed content
  const contentUrl = buildConfluenceUrl(baseUrl, `/rest/api/content/${pageId}`);
  contentUrl.search = '?expand=body.storage,metadata.labels,history.createdBy';

  const contentResult = await makeRequest({
    method: 'GET',
    url: contentUrl,
    headers: { Authorization: authHeader },
    timeoutMs,
    tlsOptions,
  });

  if (contentResult.statusCode !== 200) {
    throw new Error(`Failed to fetch page content: ${contentResult.statusCode} ${contentResult.statusMessage}`);
  }

  let contentData;
  try {
    contentData = JSON.parse(contentResult.bodyText);
  } catch (_err) {
    throw new Error(`Invalid JSON response from Confluence content API`);
  }

  // Extract content from storage format
  let plainText = '';
  if (contentData.body && contentData.body.storage) {
    plainText = stripHtmlTags(contentData.body.storage.value);
  }

  return {
    found: true,
    pageId,
    title: contentData.title,
    url: pageUrl,
    lastModified: contentData.history?.lastUpdated?.when || '',
    labels: contentData.metadata?.labels?.results?.map((l) => l.name) || [],
    content: plainText.slice(0, 8000), // Limit content to 8000 chars
    contentLength: plainText.length,
    htmlContent: contentData.body?.storage?.value || '',
  };
}

/**
 * Simple HTML tag stripper for converting Confluence storage format to plain text
 */
function stripHtmlTags(html) {
  if (!html) return '';

  return html
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

module.exports = {
  queryConfluence,
};
