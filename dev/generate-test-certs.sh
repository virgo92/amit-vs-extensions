#!/usr/bin/env bash
set -euo pipefail

CERT_DIR="${1:-certs}"
mkdir -p "$CERT_DIR"

# 1) Root CA
openssl genrsa -out "$CERT_DIR/ca.key.pem" 2048
openssl req -x509 -new -nodes -key "$CERT_DIR/ca.key.pem" -sha256 -days 3650 \
  -subj "/C=IN/ST=Karnataka/L=Bengaluru/O=Amit Dev/OU=Local Test/CN=amit-local-ca" \
  -out "$CERT_DIR/ca.cert.pem"

# 2) Server cert for localhost
openssl genrsa -out "$CERT_DIR/server.key.pem" 2048
openssl req -new -key "$CERT_DIR/server.key.pem" \
  -subj "/C=IN/ST=Karnataka/L=Bengaluru/O=Amit Dev/OU=Local Test/CN=localhost" \
  -out "$CERT_DIR/server.csr.pem"

cat > "$CERT_DIR/server.ext" <<'EXT'
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage = digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = @alt_names

[alt_names]
DNS.1 = localhost
IP.1 = 127.0.0.1
EXT

openssl x509 -req -in "$CERT_DIR/server.csr.pem" -CA "$CERT_DIR/ca.cert.pem" -CAkey "$CERT_DIR/ca.key.pem" \
  -CAcreateserial -out "$CERT_DIR/server.cert.pem" -days 825 -sha256 -extfile "$CERT_DIR/server.ext"

# 3) Client cert for mTLS
openssl genrsa -out "$CERT_DIR/client.key.pem" 2048
openssl req -new -key "$CERT_DIR/client.key.pem" \
  -subj "/C=IN/ST=Karnataka/L=Bengaluru/O=Amit Dev/OU=Local Test/CN=amit-local-client" \
  -out "$CERT_DIR/client.csr.pem"

cat > "$CERT_DIR/client.ext" <<'EXT'
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage = digitalSignature, keyEncipherment
extendedKeyUsage = clientAuth
EXT

openssl x509 -req -in "$CERT_DIR/client.csr.pem" -CA "$CERT_DIR/ca.cert.pem" -CAkey "$CERT_DIR/ca.key.pem" \
  -CAcreateserial -out "$CERT_DIR/client.cert.pem" -days 825 -sha256 -extfile "$CERT_DIR/client.ext"

rm -f "$CERT_DIR/server.csr.pem" "$CERT_DIR/client.csr.pem" "$CERT_DIR/server.ext" "$CERT_DIR/client.ext"

echo "Generated certs in: $CERT_DIR"
echo "  CA cert:      $CERT_DIR/ca.cert.pem"
echo "  Server cert:  $CERT_DIR/server.cert.pem"
echo "  Server key:   $CERT_DIR/server.key.pem"
echo "  Client cert:  $CERT_DIR/client.cert.pem"
echo "  Client key:   $CERT_DIR/client.key.pem"
