# Development Setup Guide

This guide covers setting up the development environment for local testing and debugging of the amit-vs-extensions project.

## Prerequisites

- Node.js (v14+)
- VS Code (v1.95+)
- OpenSSL (for certificate generation)

## Local Development Workflow

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Extension in Development Mode

1. Open the project in VS Code
2. Press `F5` to launch an Extension Development Host
3. A new VS Code window will open with the extension loaded

### 3. Test with Mock HTTPS Server (Optional)

For testing endpoint calling with TLS/mTLS:

#### Generate Test Certificates

```bash
./dev/generate-test-certs.sh
```

This creates certificates in the `certs/` directory:
- `ca.cert.pem` - Certificate Authority
- `server.cert.pem` & `server.key.pem` - Server certificates
- `client.cert.pem` & `client.key.pem` - Client certificates for mTLS

#### Start the Mock Server

```bash
node dev/mock-https-server.js
```

Available endpoints:
- `GET /health` - Health check
- `POST /echo` - Echo request body

#### Configure VS Code Settings

In your development window, add to VS Code settings:

```json
{
  "toolHost.baseUrl": "https://localhost:8443",
  "toolHost.tls.certPath": "/path/to/amit-vs-extensions/certs/client.cert.pem",
  "toolHost.tls.keyPath": "/path/to/amit-vs-extensions/certs/client.key.pem",
  "toolHost.tls.caPath": "/path/to/amit-vs-extensions/certs/ca.cert.pem",
  "toolHost.tls.rejectUnauthorized": true
}
```

### 4. Testing with Command Palette

In the development host window:
1. Open Command Palette (`Cmd+Shift+P`)
2. Run "Tool Host: Call Endpoint"
3. Follow prompts to configure method, path, and body

### 5. Testing with curl (Optional)

```bash
curl --cacert certs/ca.cert.pem \
  --cert certs/client.cert.pem \
  --key certs/client.key.pem \
  https://localhost:8443/health

curl --cacert certs/ca.cert.pem \
  --cert certs/client.cert.pem \
  --key certs/client.key.pem \
  -H 'Content-Type: application/json' \
  -d '{"message":"hello"}' \
  https://localhost:8443/echo
```

## Adding New Tools

1. Create a new tool module in `tools/` directory
2. Implement the tool following the pattern in [endpointTool.js](../tools/endpointTool.js)
3. Register the tool in [src/extension.js](../src/extension.js)
4. Add configuration entries in [package.json](../package.json)
5. Test in the development host

## Debugging

- Open the Developer Tools in the extension development host with `Cmd+Shift+I`
- Check the extension output channel for logs
- Set breakpoints in VS Code and use the debugger

## Building for Release

```bash
npm run build  # if applicable
```

## Notes

- Test certificates are for development only and should never be used in production
- The mock HTTPS server is a test utility and should not be deployed
- Always test extensions thoroughly before distributing to team members
