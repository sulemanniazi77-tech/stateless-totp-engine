# Stateless TOTP Implementation (RFC 6238)

### What is this for?
This project is a technical proof-of-concept for a **database-free Two-Factor Authentication (2FA)** system. 

It proves that we can verify users securely without storing unique keys for every person. Instead, we use a **Master Key** and **Math** to derive secrets on-the-fly.

### How it works (Simple Steps):
1. **Derivation:** The server takes the user's email and a secret Master Key to create a unique "User Secret."
2. **Standardization:** It uses the **RFC 6238** industry standard (the same logic as Google Authenticator).
3. **Time-Sync:** It generates a 6-digit code based on the current 30-second window of time.
4. **Verification:** The server re-calculates the code when the user submits it. If they match, access is granted.

### Why it's Credible:
* **Industry Standard:** Follows the [RFC 6238](https://datatracker.ietf.org/doc/html/rfc6238) protocol.
* **Stateless:** Zero database overhead; perfect for serverless/Lambda environments.
* **Secure:** Uses native Node.js `crypto` (HMAC-SHA1).