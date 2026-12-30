const https = require('https');

const DEFAULT_NTFY_TOPIC_URL = 'https://ntfy.sh/muskan_bandriii';
const MAX_NTFY_BYTES = 8192;

function sendJson(res, statusCode, payload) {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(payload));
}

async function readMessageText(req) {
    if (typeof req.body === 'string') {
        return req.body;
    }
    if (Buffer.isBuffer(req.body)) {
        return req.body.toString('utf8');
    }
    if (req.body && typeof req.body === 'object') {
        if (typeof req.body.message === 'string') {
            return req.body.message;
        }
        return JSON.stringify(req.body);
    }
    if (req.readableEnded) {
        return '';
    }

    const chunks = [];
    let totalBytes = 0;
    for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += buf.length;
        if (totalBytes > MAX_NTFY_BYTES) {
            const err = new Error('Payload too large');
            err.statusCode = 413;
            throw err;
        }
        chunks.push(buf);
    }
    return Buffer.concat(chunks).toString('utf8');
}

function forwardToNtfy(topicUrl, messageText) {
    return new Promise((resolve, reject) => {
        const target = new URL(topicUrl);
        const body = Buffer.from(messageText, 'utf8');

        const upstreamReq = https.request(
            {
                protocol: target.protocol,
                hostname: target.hostname,
                port: target.port || 443,
                path: target.pathname + target.search,
                method: 'POST',
                autoSelectFamily: true,
                autoSelectFamilyAttemptTimeout: 2500,
                headers: {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'Content-Length': body.length,
                    'User-Agent': 'just_for_fun-vercel-ntfy-proxy/1.0'
                }
            },
            (upstreamRes) => {
                upstreamRes.resume();
                upstreamRes.on('end', () => resolve(upstreamRes.statusCode || 502));
            }
        );

        upstreamReq.setTimeout(8000, () => {
            upstreamReq.destroy(new Error('Upstream ntfy timeout'));
        });
        upstreamReq.on('error', reject);
        upstreamReq.write(body);
        upstreamReq.end();
    });
}

module.exports = async function handler(req, res) {
    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.setHeader('Allow', 'POST, OPTIONS');
        return res.end();
    }

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST, OPTIONS');
        return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    }

    let rawText = '';
    try {
        rawText = await readMessageText(req);
    } catch (err) {
        return sendJson(res, err.statusCode || 400, { ok: false, error: err.message });
    }

    const message = rawText.trim();
    if (!message || Buffer.byteLength(message, 'utf8') > MAX_NTFY_BYTES) {
        return sendJson(res, 400, { ok: false, error: 'Invalid notification message' });
    }

    const topicUrl = process.env.NTFY_TOPIC_URL || DEFAULT_NTFY_TOPIC_URL;
    try {
        const status = await forwardToNtfy(topicUrl, message);
        if (status >= 200 && status < 300) {
            return sendJson(res, 200, { ok: true, status });
        }
        return sendJson(res, 502, { ok: false, status });
    } catch (err) {
        return sendJson(res, 502, { ok: false, error: 'Failed to reach ntfy.sh' });
    }
};
