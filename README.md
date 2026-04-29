# amit-vs-extensions

This repo is a starter VS Code extension where you can add your own tools.

## What is included right now

- A command: `Tool Host: Call Endpoint`
- A generic endpoint caller with configurable:
  - Base URL
  - Client cert path
  - Client key path
  - Key passphrase (optional)
  - CA path (optional)
  - TLS verification toggle

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Open this folder in VS Code.
3. Press `F5` to launch an Extension Development Host.
4. In the new window, run command palette: `Tool Host: Call Endpoint`.

## Settings

Search for `Tool Host` in VS Code settings or set in `settings.json`:

```json
{
  "toolHost.baseUrl": "https://api.example.com",
  "toolHost.timeoutMs": 30000,
  "toolHost.tls.certPath": "/absolute/path/client-cert.pem",
  "toolHost.tls.keyPath": "/absolute/path/client-key.pem",
  "toolHost.tls.passphrase": "",
  "toolHost.tls.caPath": "",
  "toolHost.tls.rejectUnauthorized": true
}
```

## Extend with more tools

- Add each new tool module under `tools/`.
- Register commands in `src/extension.js`.
- Add command + config metadata in `package.json`.

## Copilot integration note

This scaffold creates callable extension commands and a tool module. For direct Copilot tool invocation, the next step is wiring these tool modules to the VS Code language model/tool APIs supported by your target VS Code + GitHub Copilot version.

## Local TLS test setup (dummy endpoint + certs)

Generate local test certs:

```bash
./scripts/generate-test-certs.sh
```

Start mock HTTPS API (requires client cert by default):

```bash
node scripts/mock-https-server.js
```

Test with curl (mTLS):

```bash
curl --cacert certs/ca.cert.pem \
  --cert certs/client.cert.pem \
  --key certs/client.key.pem \
  https://localhost:8443/health

curl --cacert certs/ca.cert.pem \
  --cert certs/client.cert.pem \
  --key certs/client.key.pem \
  -H 'Content-Type: application/json' \
  -d '{"hello":"from-curl"}' \
  https://localhost:8443/echo
```

Use these extension settings for this local server:

```json
{
  "toolHost.baseUrl": "https://localhost:8443",
  "toolHost.tls.certPath": "/Users/amitshukla/Documents/amit-vs-extensions/certs/client.cert.pem",
  "toolHost.tls.keyPath": "/Users/amitshukla/Documents/amit-vs-extensions/certs/client.key.pem",
  "toolHost.tls.caPath": "/Users/amitshukla/Documents/amit-vs-extensions/certs/ca.cert.pem",
  "toolHost.tls.rejectUnauthorized": true
}
```
