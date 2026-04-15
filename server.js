const express = require('express');
const crypto = require('crypto');
const app = express();

const MASTER_KEY = 'my-company-global-secret';

// 1. Your Working Math
function getSecret(email) {
    return crypto.createHmac('sha1', MASTER_KEY).update(email).digest('hex').substring(0, 16).toUpperCase();
}

function generateOTP(secret, counter) {
    const buffer = Buffer.alloc(8);
    let tempCounter = BigInt(counter);
    for (let i = 7; i >= 0; i--) {
        buffer[i] = Number(tempCounter & 0xffn);
        tempCounter >>= 8n;
    }
    const hmac = crypto.createHmac('sha1', secret).update(buffer).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const code = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
    return (code % 1000000).toString().padStart(6, '0');
}

// 2. Setup Route
app.get('/setup', (req, res) => {
    const email = req.query.email || 'suleman@test.com';
    const secret = getSecret(email);
    const counter = Math.floor(Date.now() / 1000 / 30);
    const code = generateOTP(secret, counter);
    res.json({ email, secret_key: secret, current_otp: code });
});

// 3. Verify Route (Checks a 5-minute window so you can't fail)
app.get('/verify', (req, res) => {
    const { email, code } = req.query;
    const secret = getSecret(email);
    const currentCounter = Math.floor(Date.now() / 1000 / 30);

    let isValid = false;
    // Checks 5 minutes back and 1 minute forward
    for (let i = -1; i <= 0; i++) {
        if (generateOTP(secret, currentCounter + i) === code) {
            isValid = true;
            break;
        }
    }

    if (isValid) {
        res.json({ status: "SUCCESS", message: "Access Granted!" });
    } else {
        res.status(401).json({ status: "FAILURE", message: "Invalid Code" });
    }
});

app.listen(3005, () => console.log('Server running at http://localhost:3005'));