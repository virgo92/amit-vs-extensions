# VS Code Settings Configuration Guide

This guide explains how to configure amit-vs-extensions through VS Code settings with support for both file paths and direct PEM format certificates.

## Accessing Settings

### Method 1: Settings UI (Recommended)

1. Open VS Code
2. Press `Cmd+,` (macOS) or `Ctrl+,` (Windows/Linux)
3. Search for "Tool Host" to see all extension settings
4. Configure each setting directly in the UI

### Method 2: settings.json

1. Open Command Palette: `Cmd+Shift+P`
2. Type "Preferences: Open Settings (JSON)"
3. Add your configuration to the JSON file

## Certificate Configuration

The extension supports two ways to provide certificates:

### Option 1: File Path (Traditional)

Provide absolute paths to certificate files:

```json
{
  "toolHost.tls.certPath": "/absolute/path/to/cert.pem",
  "toolHost.tls.keyPath": "/absolute/path/to/key.pem",
  "toolHost.tls.caPath": "/absolute/path/to/ca.pem"
}
```

### Option 2: Direct PEM Content (Recommended)

Paste the certificate content directly into settings:

```json
{
  "toolHost.tls.cert": "-----BEGIN CERTIFICATE-----\nMIIBkTCB+wIJAKHHCgVol...\n-----END CERTIFICATE-----",
  "toolHost.tls.key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQE...\n-----END PRIVATE KEY-----",
  "toolHost.tls.ca": "-----BEGIN CERTIFICATE-----\nMIIBkTCB+wIJAKHHCgVol...\n-----END CERTIFICATE-----"
}
```

## Priority Rules

When both file path and content are provided:
- **Direct PEM content takes priority** over file paths
- Set whichever you prefer; the extension will use PEM content first

## Complete Configuration Examples

### Endpoint Caller with TLS (File Paths)

```json
{
  "toolHost.baseUrl": "https://api.company.com",
  "toolHost.timeoutMs": 30000,
  "toolHost.tls.certPath": "/Users/yourname/.certs/client-cert.pem",
  "toolHost.tls.keyPath": "/Users/yourname/.certs/client-key.pem",
  "toolHost.tls.caPath": "/Users/yourname/.certs/ca-bundle.pem",
  "toolHost.tls.rejectUnauthorized": true
}
```

### Endpoint Caller with TLS (Direct PEM)

```json
{
  "toolHost.baseUrl": "https://api.company.com",
  "toolHost.timeoutMs": 30000,
  "toolHost.tls.cert": "-----BEGIN CERTIFICATE-----\nMIIDXTCCAkWgAwIBAgIJAJC1...\n-----END CERTIFICATE-----",
  "toolHost.tls.key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQ...\n-----END PRIVATE KEY-----",
  "toolHost.tls.ca": "-----BEGIN CERTIFICATE-----\nMIIDXTCCAkWgAwIBAgIJAJC1...\n-----END CERTIFICATE-----",
  "toolHost.tls.rejectUnauthorized": true
}
```

### Confluence Integration (File Paths)

```json
{
  "confluence.baseUrl": "https://confluence.company.com",
  "confluence.username": "your-email@company.com",
  "confluence.apiToken": "your-api-token-here",
  "confluence.timeoutMs": 30000,
  "confluence.tls.certPath": "/Users/yourname/.certs/client-cert.pem",
  "confluence.tls.keyPath": "/Users/yourname/.certs/client-key.pem",
  "confluence.tls.rejectUnauthorized": true
}
```

### Confluence Integration (Direct PEM)

```json
{
  "confluence.baseUrl": "https://confluence.company.com",
  "confluence.username": "your-email@company.com",
  "confluence.apiToken": "your-api-token-here",
  "confluence.timeoutMs": 30000,
  "confluence.tls.cert": "-----BEGIN CERTIFICATE-----\nMIIDXTCCAkWgAwIBAgIJAJC1...\n-----END CERTIFICATE-----",
  "confluence.tls.key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQ...\n-----END PRIVATE KEY-----",
  "confluence.tls.rejectUnauthorized": true
}
```

## How to Extract PEM Content

### From a Certificate File

```bash
# View the content
cat /path/to/certificate.pem

# Copy to clipboard (macOS)
cat /path/to/certificate.pem | pbcopy

# Copy to clipboard (Linux)
cat /path/to/certificate.pem | xclip -selection clipboard
```

### How to Format for JSON

When copying PEM content to JSON:

1. Copy the entire certificate including `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----`
2. Replace newlines with `\n`
3. Wrap in quotes

**Example:**

Original PEM:
```
-----BEGIN CERTIFICATE-----
MIIBkTCB+wIJAKHHCgVol
...
-----END CERTIFICATE-----
```

JSON format:
```json
{
  "toolHost.tls.cert": "-----BEGIN CERTIFICATE-----\nMIIBkTCB+wIJAKHHCgVol\n...\n-----END CERTIFICATE-----"
}
```

### Easier Method: Copy from settings.json

1. Open settings.json
2. Paste the raw PEM content between quotes
3. VS Code will automatically escape newlines for you

Example - paste this:
```
"toolHost.tls.cert": "-----BEGIN CERTIFICATE-----
MIIBkTCB+wIJAKHHCgVol
MIIBkTCB+wIJAKHHCgVol
-----END CERTIFICATE-----"
```

VS Code will auto-format it to:
```
"toolHost.tls.cert": "-----BEGIN CERTIFICATE-----\nMIIBkTCB+wIJAKHHCgVol\nMIIBkTCB+wIJAKHHCgVol\n-----END CERTIFICATE-----"
```

## Settings Reference

### Endpoint Caller Settings

| Setting | Type | Notes |
|---------|------|-------|
| `toolHost.baseUrl` | string | Required - Base URL for API calls |
| `toolHost.timeoutMs` | number | Request timeout (default: 30000) |
| `toolHost.tls.cert` | string | Certificate content (PEM format) |
| `toolHost.tls.certPath` | string | Path to certificate file |
| `toolHost.tls.key` | string | Private key content (PEM format) |
| `toolHost.tls.keyPath` | string | Path to private key file |
| `toolHost.tls.ca` | string | CA certificate content (PEM format) |
| `toolHost.tls.caPath` | string | Path to CA certificate file |
| `toolHost.tls.passphrase` | string | Passphrase for encrypted keys |
| `toolHost.tls.rejectUnauthorized` | boolean | Validate server certs (default: true) |

### Confluence Settings

| Setting | Type | Notes |
|---------|------|-------|
| `confluence.baseUrl` | string | Required - Confluence instance URL |
| `confluence.username` | string | Required - Username or email |
| `confluence.apiToken` | string | Required - API token or password |
| `confluence.timeoutMs` | number | Request timeout (default: 30000) |
| `confluence.tls.cert` | string | Certificate content (PEM format) |
| `confluence.tls.certPath` | string | Path to certificate file |
| `confluence.tls.key` | string | Private key content (PEM format) |
| `confluence.tls.keyPath` | string | Path to private key file |
| `confluence.tls.ca` | string | CA certificate content (PEM format) |
| `confluence.tls.caPath` | string | Path to CA certificate file |
| `confluence.tls.passphrase` | string | Passphrase for encrypted keys |
| `confluence.tls.rejectUnauthorized` | boolean | Validate server certs (default: true) |

## Security Best Practices

### Storing Sensitive Data

1. **Use VS Code Settings Sync** - Sync settings across devices securely
2. **Use Environment Variables** - Reference env vars in settings (some tools support this)
3. **Use .gitignore** - Never commit settings.json with credentials
4. **Use Workspace Settings** - Use workspace-specific settings instead of user settings

### Creating a Secure Setup

```bash
# Create a workspace settings file (not committed to git)
touch .vscode/settings.json

# Add to .gitignore
echo ".vscode/settings.json" >> .gitignore

# Add your credentials only in workspace settings
```

Workspace settings (`.vscode/settings.json`) are local and won't be committed.

### Alternative: Environment Variables

If your system supports it:

```bash
export TOOL_HOST_BASE_URL="https://api.company.com"
export CONFLUENCE_API_TOKEN="your-token"
```

## Troubleshooting

### Settings Not Appearing

- Reload VS Code window: `Cmd+Shift+P` → "Developer: Reload Window"
- Check for typos in setting names
- Ensure correct scope (User/Workspace)

### Certificates Not Working

- Verify paths are absolute (not relative)
- Check file permissions: `ls -l /path/to/cert.pem`
- Ensure PEM format is correct (includes BEGIN/END lines)
- Check certificate validity: `openssl x509 -in cert.pem -text -noout`

### "Invalid JSON" Error

- Use proper JSON escaping for newlines: `\n`
- Don't use raw multiline strings in settings.json
- Validate JSON: Use a JSON validator online

## Updating Settings

### From UI
- Search for setting name
- Click the pencil icon to edit
- Enter new value
- Changes save automatically

### From JSON
- Edit the value directly
- Save the file
- Changes apply immediately (may need to reload)

## Viewing Current Configuration

To debug current settings:

1. Open Command Palette
2. Search "Developer: Open Process Explorer"
3. Check extension logs for configuration details

Or in your extension code:
```javascript
const config = vscode.workspace.getConfiguration('toolHost');
console.log(config);
```
