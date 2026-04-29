# Confluence Integration Guide

This guide explains how to set up and use the Confluence document search tool in the amit-vs-extensions.

## Prerequisites

- Confluence instance (Cloud or Server/Data Center)
- Confluence username or email
- Confluence API token (for Cloud) or password (for Server)

## Getting Your Confluence API Token

### Atlassian Cloud Confluence

1. Go to https://id.atlassian.com/manage/api-tokens
2. Click "Create API token"
3. Name it (e.g., "VS Code Extension")
4. Copy the generated token

### Confluence Server/Data Center

For self-hosted instances, you can use your Confluence password directly, or create API tokens if your instance supports it.

## Configuration

Add these settings to VS Code's `settings.json`:

```json
{
  "confluence.baseUrl": "https://your-workspace.atlassian.net",
  "confluence.username": "your-email@example.com",
  "confluence.apiToken": "your-api-token-here"
}
```

### For Self-Hosted Confluence

```json
{
  "confluence.baseUrl": "https://confluence.yourcompany.com",
  "confluence.username": "your-username",
  "confluence.apiToken": "your-password-or-token"
}
```

### With TLS/mTLS (If Required)

If your Confluence instance requires client certificates:

```json
{
  "confluence.baseUrl": "https://secure-confluence.yourcompany.com",
  "confluence.username": "your-username",
  "confluence.apiToken": "your-token",
  "confluence.tls.certPath": "/absolute/path/to/client-cert.pem",
  "confluence.tls.keyPath": "/absolute/path/to/client-key.pem",
  "confluence.tls.caPath": "/absolute/path/to/ca.pem",
  "confluence.tls.rejectUnauthorized": true
}
```

## Using the Confluence Tool

### Manual Command

1. Open Command Palette (`Cmd+Shift+P`)
2. Run "Tool Host: Query Confluence"
3. Enter the page title to search for (e.g., "Design Doc", "API Guidelines")
4. The tool will:
   - Search for the page by title (partial matches work)
   - Retrieve the full content
   - Display it in a new editor tab
   - Show metadata (URL, last modified, labels)

### Examples

**Search for a design document:**
```
Query: Design Doc
```

**Search for a checklist:**
```
Query: Deployment Checklist
```

**Search for architecture documentation:**
```
Query: System Architecture
```

## Using with GitHub Copilot

Call the Confluence tool from Copilot Chat or prompts:

```
@codebase Can you elaborate what is in this design doc?
```

Copilot will use the `queryConfluence` tool to fetch and analyze the page content.

### Example Use Cases with Copilot

**Understanding Requirements:**
```prompt
@codebase I need to implement the feature from "Feature Specifications" document. 
Can you review it and tell me what needs to be done?
```

**Following Procedures:**
```prompt
@codebase Can you go through the "Database Migration Checklist" and help me 
prepare the migration script?
```

**Referencing Guidelines:**
```prompt
@codebase Check our "API Design Guidelines" document and help me refactor 
this endpoint to follow the standards.
```

## Search Behavior

- **Partial Matching**: The tool searches for pages with titles containing your query (case-insensitive)
- **Returns First Match**: If multiple pages match, the first result is returned
- **Content Limit**: Page content is limited to 8000 characters for performance
- **Full Text Available**: Navigate to the Confluence URL shown in the response for the full page

## Troubleshooting

### "No Confluence pages found"

- Verify the page title exactly (or partial match is in the title)
- Check that you have access to the page in Confluence
- Ensure your credentials are correct

### "Client certificate required or invalid"

- Verify TLS certificate paths are correct and absolute paths
- Ensure certificate files are readable
- Check the certificate is valid for your Confluence instance

### "Timeout"

- Increase `confluence.timeoutMs` (default: 30000)
- Check network connectivity to Confluence
- Verify Confluence instance is accessible

### Authentication Errors

- For Cloud: Use an API token, not your password
- For Server: Use password or API token if supported
- Verify username/email is correct
- Check token hasn't expired (Cloud tokens don't expire, but accounts can be removed)

## Performance Tips

- Use specific page titles for faster searches
- Confluence server response time affects tool responsiveness
- Large pages may take longer to retrieve
- Consider using Confluence spaces to narrow down searches

## Security

- **Never hardcode credentials**: Always use VS Code settings or environment variables
- **Use API tokens**: More secure than passwords and can be revoked
- **TLS verification**: Keep `confluence.tls.rejectUnauthorized` as `true` in production
- **Credentials in settings**: Avoid committing `settings.json` with credentials to version control

## Limitations

- Page content is converted to plain text (HTML formatting is removed)
- Attachments and complex macros are not retrieved
- Page metadata is limited to title, URL, labels, and last modified date
- Search is by page title only (not content search)

## Future Enhancements

- Space filtering for more targeted searches
- Advanced CQL (Confluence Query Language) support
- Caching for frequently accessed pages
- Attachment handling
- Watch list for documentation changes
