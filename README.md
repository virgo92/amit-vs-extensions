# amit-vs-extensions

A VS Code extension that provides a flexible HTTP/HTTPS endpoint caller tool with support for mutual TLS (mTLS) authentication. Perfect for teams building integrations with APIs, microservices, and external systems.

## Features

- **HTTP/HTTPS Endpoint Caller** - Make HTTP requests directly from VS Code
- **Mutual TLS (mTLS) Support** - Secure authentication with certificate-based client credentials
- **Configurable Settings** - Custom base URLs, timeouts, and certificate paths
- **GitHub Copilot Integration** - Use as a language model tool for AI-assisted development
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

## Configuration Reference

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `toolHost.baseUrl` | string | `https://api.example.com` | Base URL for API requests |
| `toolHost.timeoutMs` | number | `30000` | Request timeout in milliseconds |
| `toolHost.tls.certPath` | string | `` | Path to client certificate (PEM) for mTLS |
| `toolHost.tls.keyPath` | string | `` | Path to client private key (PEM) for mTLS |
| `toolHost.tls.passphrase` | string | `` | Passphrase for encrypted private key |
| `toolHost.tls.caPath` | string | `` | Path to custom CA certificate (PEM) |
| `toolHost.tls.rejectUnauthorized` | boolean | `true` | Validate server TLS certificates (keep true in production) |

## Architecture

```
src/
├── extension.js       # Main extension entry point and command handlers
tools/
├── endpointTool.js    # HTTP/HTTPS endpoint caller implementation
dev/
├── generate-test-certs.sh    # Development certificate generation
├── mock-https-server.js      # Test HTTPS server with mTLS support
└── DEV_SETUP.md       # Development setup instructions
```

## Development

For local development and testing, see the [Development Setup Guide](./dev/DEV_SETUP.md).

To contribute, please read [CONTRIBUTING.md](./CONTRIBUTING.md).

## Use Cases

- **API Development** - Test endpoints during development
- **Microservices** - Call other services directly from your editor
- **Integrations** - Build and test integration workflows
- **Debugging** - Validate endpoint behavior during troubleshooting
- **Automation** - Chain requests using VS Code tasks or scripts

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

- [ ] Request history and replay
- [ ] Request templating with variables
- [ ] Response formatting and syntax highlighting
- [ ] Export capabilities (cURL, Postman, etc.)
- [ ] Built-in API documentation viewer
