import { createCipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
// server/_lib/link-code.ts
var alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var associatedData = Buffer.from("ye-enat:telegram-link:v1");
var linkLifetimeMs = 2592e6;
var nonceBytes = 12;
var plaintextBytes = 12;
function linkKey(secret) {
	if (Buffer.byteLength(secret, "utf8") < 32) throw new Error("Telegram link secret is unavailable");
	return createHash("sha256").update(associatedData).update("\0").update(secret).digest();
}
function encode(bytes) {
	let output = "";
	let carry = 0;
	let bits = 0;
	for (const byte of bytes) {
		carry = carry << 8 | byte;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			output += alphabet[carry >> bits & 31];
		}
	}
	return output;
}
async function makeLinkCode(chatId, secret, now = Date.now()) {
	if (!Number.isSafeInteger(chatId) || chatId <= 0) throw new Error("Private chats only");
	const nonce = randomBytes(nonceBytes);
	const plaintext = Buffer.alloc(plaintextBytes);
	plaintext.writeBigUInt64BE(BigInt(chatId));
	plaintext.writeUInt32BE(Math.floor((now + linkLifetimeMs) / 1e3), 8);
	const cipher = createCipheriv("aes-256-gcm", linkKey(secret), nonce);
	cipher.setAAD(associatedData);
	const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
	return "T1-" + encode(Buffer.concat([
		nonce,
		encrypted,
		cipher.getAuthTag()
	]));
}
// server/_lib/telegram-api.ts
function telegramSender(token, send = fetch) {
	return async (chatId, message) => {
		try {
			if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) return "unknown";
			const response = await send("https://api.telegram.org/bot" + token + "/sendMessage", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					chat_id: chatId,
					text: message,
					link_preview_options: { is_disabled: true }
				}),
				signal: AbortSignal.timeout(6e3),
				redirect: "error",
				cache: "no-store"
			});
			const reply = await response.json();
			if (response.ok && reply.ok === true) return "sent";
			if (reply.ok === false && response.status < 500) return "failed";
			return "unknown";
		} catch {
			return "unknown";
		}
	};
}
async function readTelegramRequest(request, limit) {
	const reader = request.body?.getReader();
	if (!reader || Number(request.headers.get("Content-Length")) > limit) return null;
	let size = 0;
	let content = "";
	const decoder = new TextDecoder();
	try {
		while (true) {
			const chunk = await reader.read();
			if (chunk.done) break;
			size += chunk.value.byteLength;
			if (size > limit) {
				reader.cancel().catch(() => void 0);
				return null;
			}
			content += decoder.decode(chunk.value, { stream: true });
		}
		const body = JSON.parse(content + decoder.decode());
		return body && typeof body === "object" && !Array.isArray(body) ? body : null;
	} catch {
		return null;
	} finally {
		reader.releaseLock();
	}
}
function telegramReply(status, body, headers = {}) {
	return Response.json(body, {
		status,
		headers: {
			"Cache-Control": "no-store",
			...headers
		}
	});
}
// server/telegram.ts
var digest = (value) => createHash("sha256").update(value).digest();
function createTelegramWebhook(linkSecret, webhookSecret, send) {
	const expected = digest(webhookSecret);
	return async (request) => {
		if (request.method !== "POST") return telegramReply(405, { error: "method_not_allowed" }, { Allow: "POST" });
		const supplied = request.headers.get("x-telegram-bot-api-secret-token");
		if (!supplied || supplied.length > 256 || !timingSafeEqual(digest(supplied), expected)) return telegramReply(403, { error: "forbidden" });
		const message = (await readTelegramRequest(request, 16384))?.message;
		const id = message?.chat?.id;
		if (message?.chat?.type !== "private" || typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0 || typeof message.text !== "string" || !/^\/start(?:@[A-Za-z0-9_]+)?(?:\s|$)/.test(message.text)) return telegramReply(200, { ok: true });
		const result = await send(id, "Your demo link code:\n" + await makeLinkCode(id, linkSecret) + "\nShare it only with the person you agreed to help. It expires in 30 days. Messages stay in Telegram history.");
		return telegramReply(result === "failed" ? 502 : 200, { ok: result === "sent" });
	};
}
async function POST(request) {
	if (request.method !== "POST") return telegramReply(405, { error: "method_not_allowed" }, { Allow: "POST" });
	const { TELEGRAM_BOT_TOKEN, LINK_SECRET, WEBHOOK_SECRET } = process.env;
	if (!TELEGRAM_BOT_TOKEN || !LINK_SECRET || Buffer.byteLength(LINK_SECRET) < 32 || !WEBHOOK_SECRET) return telegramReply(503, { error: "not_configured" });
	return createTelegramWebhook(LINK_SECRET, WEBHOOK_SECRET, telegramSender(TELEGRAM_BOT_TOKEN))(request);
}
var telegram_default = { fetch: POST };
export { POST, createTelegramWebhook, telegram_default as default };
