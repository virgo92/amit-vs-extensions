const { readCertificate, buildUrl, makeRequest, buildBasicAuthHeader } = require('./commonUtils');

/**
 * Search for a Confluence page by title and retrieve its content
 */
async function queryConfluence(options) {
  const { pageTitle, configuration } = options;

  const baseUrl = configuration.get('confluence.baseUrl');
  const username = configuration.get('confluence.username');
  const apiToken = configuration.get('confluence.apiToken');
  const timeoutMs = Number(configuration.get('confluence.timeoutMs', 30000));

  const passphrase = configuration.get('confluence.tls.passphrase', '');
  const rejectUnauthorized = Boolean(configuration.get('confluence.tls.rejectUnauthorized', true));

  // Build TLS options (support both file paths and direct PEM content)
  const tlsOptions = {
    rejectUnauthorized,
    cert: readCertificate({
      contentKey: 'confluence.tls.cert',
      pathKey: 'confluence.tls.certPath',
      configuration,
    }),
    key: readCertificate({
      contentKey: 'confluence.tls.key',
      pathKey: 'confluence.tls.keyPath',
      configuration,
    }),
    ca: readCertificate({
      contentKey: 'confluence.tls.ca',
      pathKey: 'confluence.tls.caPath',
      configuration,
    }),
    passphrase: passphrase && String(passphrase).trim().length > 0 ? passphrase : undefined,
  };

  // Build auth header
  const authHeader = buildBasicAuthHeader(username, apiToken);
  if (!authHeader) {
    throw new Error('confluence.username and confluence.apiToken are required. Set them in VS Code settings.');
  }

  // Step 1: Search for the page
  const searchUrl = buildUrl(baseUrl, '/rest/api/content/search');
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
  const contentUrl = buildUrl(baseUrl, `/rest/api/content/${pageId}`);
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
    content: plainText.slice(0, 8000),
    contentLength: plainText.length,
    htmlContent: contentData.body?.storage?.value || '',
  };
}

/**
 * Convert HTML to plain text
 */
function stripHtmlTags(html) {
  if (!html) return '';

  return html
    .replace(/<[^>]*>/g, '')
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
