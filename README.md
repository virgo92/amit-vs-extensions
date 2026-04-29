# amit-vs-extensions

A VS Code extension that provides flexible HTTP/HTTPS endpoint calling and Confluence documentation integration with mutual TLS (mTLS) support. Perfect for teams building integrations with APIs, microservices, and documentation in Confluence.

## Features

- **HTTP/HTTPS Endpoint Caller** - Make HTTP requests directly from VS Code
- **Confluence Document Search** - Search and retrieve Confluence pages by title
- **Mutual TLS (mTLS) Support** - Secure authentication with certificate-based credentials
- **Configurable Settings** - Custom base URLs, timeouts, and certificate paths
- **GitHub Copilot Integration** - Use as language model tools for AI-assisted development
- **Error Handling** - Comprehensive error reporting and validation

## Quick Start

### Installation

1. Clone or open this project in VS Code
2. Install dependencies:
   ```bash
   npm install
   ```
3. Press `F5` to launch the Extension Development Host

### Basic Usage

1. Open Command Palette (`Cmd+Shift+P` on macOS, `Ctrl+Shift+P` on Windows/Linux)
2. Run "Tool Host: Call Endpoint"
3. Select HTTP method (GET, POST, PUT, PATCH, DELETE)
4. Enter the endpoint path (e.g., `/api/users`)
5. Optionally provide a JSON request body

### Configuration

Configure the extension via VS Code settings (`settings.json`):

```json
{
  "toolHost.baseUrl": "https://api.example.com",
  "toolHost.timeoutMs": 30000
}
```

#### With TLS/mTLS

```json
{
  "toolHost.baseUrl": "https://secure-api.example.com",
  "toolHost.timeoutMs": 30000,
  "toolHost.tls.certPath": "/absolute/path/to/client-cert.pem",
  "toolHost.tls.keyPath": "/absolute/path/to/client-key.pem",
  "toolHost.tls.passphrase": "",
  "toolHost.tls.caPath": "/absolute/path/to/ca.pem",
  "toolHost.tls.rejectUnauthorized": true
}
```

### Confluence Integration

Configure Confluence access in VS Code settings:

```json
{
  "confluence.baseUrl": "https://confluence.example.com",
  "confluence.username": "your-email@example.com",
  "confluence.apiToken": "your-api-token-here",
  "confluence.timeoutMs": 30000
}
```

#### With Confluence TLS/mTLS

```json
{
  "confluence.baseUrl": "https://secure-confluence.example.com",
  "confluence.username": "your-email@example.com",
  "confluence.apiToken": "your-api-token",
  "confluence.tls.certPath": "/absolute/path/to/client-cert.pem",
  "confluence.tls.keyPath": "/absolute/path/to/client-key.pem",
  "confluence.tls.caPath": "/absolute/path/to/ca.pem",
  "confluence.tls.rejectUnauthorized": true
}
```

## Configuration Reference

### Endpoint Caller

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `toolHost.baseUrl` | string | `https://api.example.com` | Base URL for API requests |
| `toolHost.timeoutMs` | number | `30000` | Request timeout in milliseconds |
| `toolHost.tls.certPath` | string | `` | Path to client certificate (PEM) for mTLS |
| `toolHost.tls.keyPath` | string | `` | Path to client private key (PEM) for mTLS |
| `toolHost.tls.passphrase` | string | `` | Passphrase for encrypted private key |
| `toolHost.tls.caPath` | string | `` | Path to custom CA certificate (PEM) |
| `toolHost.tls.rejectUnauthorized` | boolean | `true` | Validate server TLS certificates (keep true in production) |

### Confluence Integration

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `confluence.baseUrl` | string | `https://confluence.example.com` | Base URL for Confluence instance |
| `confluence.username` | string | `` | Confluence username or email for auth |
| `confluence.apiToken` | string | `` | Confluence API token (use API tokens for cloud) |
| `confluence.timeoutMs` | number | `30000` | Request timeout in milliseconds |
| `confluence.tls.certPath` | string | `` | Path to client certificate (PEM) for mTLS |
| `confluence.tls.keyPath` | string | `` | Path to client private key (PEM) for mTLS |
| `confluence.tls.passphrase` | string | `` | Passphrase for encrypted private key |
| `confluence.tls.caPath` | string | `` | Path to custom CA certificate (PEM) |
| `confluence.tls.rejectUnauthorized` | boolean | `true` | Validate server TLS certificates (keep true in production) |

## Architecture

```
src/
├── extension.js       # Main extension entry point and command handlers
tools/
├── endpointTool.js    # HTTP/HTTPS endpoint caller implementation
├── confluenceTool.js  # Confluence document search and retrieval
dev/
├── generate-test-certs.sh    # Development certificate generation
├── mock-https-server.js      # Test HTTPS server with mTLS support
└── DEV_SETUP.md       # Development setup instructions
```

## Development

For local development and testing, see the [Development Setup Guide](./dev/DEV_SETUP.md).

For Confluence integration setup, see the [Confluence Setup Guide](./dev/CONFLUENCE_SETUP.md).

For configuring settings and certificates, see the [Settings Configuration Guide](./dev/SETTINGS_GUIDE.md).

To contribute, please read [CONTRIBUTING.md](./CONTRIBUTING.md).

## Use Cases

### Endpoint Caller
- **API Development** - Test endpoints during development
- **Microservices** - Call other services directly from your editor
- **Integrations** - Build and test integration workflows
- **Debugging** - Validate endpoint behavior during troubleshooting
- **Automation** - Chain requests using VS Code tasks or scripts

### Confluence Integration
- **Design Documents** - Quickly access and review design docs while coding: *"Can you elaborate what is there in this design doc?"*
- **Checklists** - Reference project checklists: *"Please go through this checklist document and run the SQLs"*
- **API Guidelines** - Access API standards and best practices
- **Architecture Docs** - Access system architecture and decision records
- **Runbooks** - Retrieve operational procedures and troubleshooting guides
- **Copilot Context** - Provide Confluence content as context for AI-assisted development

## Security

- Supports certificate-based authentication (mTLS)
- Validates server TLS certificates by default
- Handles sensitive credentials securely
- All requests are made over HTTPS when configured
- No data is stored or logged beyond the request/response

## Requirements

- VS Code 1.95.0 or higher
- Node.js 14+ (for development)

## License

MIT License - See [LICENSE](./LICENSE) file for details

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## Roadmap

### Endpoint Caller
- [ ] Request history and replay
- [ ] Request templating with variables
- [ ] Response formatting and syntax highlighting
- [ ] Export capabilities (cURL, Postman, etc.)

### Confluence Integration
- [ ] Advanced search filters (space, author, date range)
- [ ] Confluence page template support
- [ ] Inline Confluence page preview in hover tooltips
- [ ] Confluence attachment handling
- [ ] Watch list for documentation changes
- [ ] Integration with code comments for doc references
