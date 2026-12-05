import { createDecipheriv, createHash } from "node:crypto";
// ../shared/kv.ts
var compareAndWriteScript = [
	"local count = tonumber(ARGV[1])",
	"for i=1,count do",
	"  local current = redis.call('GET', KEYS[i]) or ''",
	"  if current ~= ARGV[1+i] then return 0 end",
	"end",
	"for i=count+1,#KEYS do",
	"  local offset = 2 + count + (i-count-1)*2",
	"  local value = ARGV[offset]",
	"  if value == '' then redis.call('DEL', KEYS[i])",
	"  else redis.call('SET', KEYS[i], value, 'PXAT', ARGV[offset+1]) end",
	"end",
	"return 1"
].join("\n");
var incrementScript = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";
function upstashKv(env, send = fetch) {
	const url = env.UPSTASH_REDIS_REST_URL;
	const token = env.UPSTASH_REDIS_REST_TOKEN;
	if (!url || !token) throw new Error("Report storage keys missing");
	let scheme;
	try {
		scheme = new URL(url).protocol;
	} catch {
		throw new Error("Report storage URL is not a valid link");
	}
	if (scheme !== "https:") throw new Error("Report storage URL must start with https, found " + scheme.replace(/[^a-z:]/g, ""));
	async function command(args) {
		const response = await send(url, {
			method: "POST",
			headers: {
				Authorization: "Bearer " + token,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(args),
			signal: AbortSignal.timeout(3e3),
			redirect: "error",
			cache: "no-store"
		});
		if (!response.ok) throw new Error("Report storage unavailable");
		const { result, error } = await response.json();
		if (error !== void 0 || result === void 0) throw new Error("Report storage unavailable");
		return result;
	}
	return {
		async read(keys) {
			if (!keys.length) return [];
			const values = await command(["MGET", ...keys]);
			if (!Array.isArray(values) || values.length !== keys.length) throw new Error("Invalid report storage response");
			return values.map((value) => {
				if (value === null) return null;
				if (typeof value !== "string") throw new Error("Invalid report storage value");
				return value;
			});
		},
		async compareAndWrite(checks, changes) {
			const keys = [...checks.map(({ key }) => key), ...changes.map(({ key }) => key)];
			const args = [
				checks.length,
				...checks.map(({ value }) => value ?? ""),
				...changes.flatMap((change) => change.value === null ? ["", 0] : [change.value, change.expiresAt])
			];
			const result = await command([
				"EVAL",
				compareAndWriteScript,
				keys.length,
				...keys,
				...args
			]);
			if (result !== 0 && result !== 1) throw new Error("Invalid report storage outcome");
			return result === 1;
		},
		async list(prefix) {
			let cursor = "0";
			const found = /* @__PURE__ */ new Set();
			do {
				const result = await command([
					"SCAN",
					cursor,
					"MATCH",
					prefix + "*",
					"COUNT",
					100
				]);
				if (!Array.isArray(result) || typeof result[0] !== "string" || !Array.isArray(result[1])) throw new Error("Invalid report index");
				cursor = result[0];
				if (!/^\d+$/.test(cursor)) throw new Error("Invalid report index cursor");
				for (const key of result[1]) {
					if (typeof key !== "string") throw new Error("Invalid report index key");
					if (key.startsWith(prefix)) found.add(key);
				}
			} while (cursor !== "0");
			return [...found];
		},
		async increment(key, ttlSeconds) {
			const result = await command([
				"EVAL",
				incrementScript,
				1,
				key,
				ttlSeconds
			]);
			if (typeof result !== "number" || !Number.isSafeInteger(result) || result < 1) throw new Error("Invalid rate result");
			return result;
		}
	};
}
// server/_lib/link-code.ts
var alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var prefix = "T1";
var associatedData = Buffer.from("ye-enat:telegram-link:v1");
var nonceBytes = 12;
function linkKey(secret) {
	if (Buffer.byteLength(secret, "utf8") < 32) throw new Error("Telegram link secret is unavailable");
	return createHash("sha256").update(associatedData).update("\0").update(secret).digest();
}
function decode(value) {
	const bytes = [];
	let carry = 0;
	let bits = 0;
	for (const character of value) {
		const digit = alphabet.indexOf(character);
		if (digit === -1) return null;
		carry = carry << 5 | digit;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			bytes.push(carry >> bits & 255);
		}
	}
	return Buffer.from(bytes);
}
function readTelegramLink(code, secret, now = Date.now(), allowExpired = false) {
	if (code.length > 128) return null;
	const normalized = code.toUpperCase().replace(/[\s-]/g, "");
	if (!normalized.startsWith(prefix) || normalized.length !== 66) return null;
	const packed = decode(normalized.slice(2));
	if (!packed) return null;
	const nonce = packed.subarray(0, nonceBytes);
	try {
		const cipher = createDecipheriv("aes-256-gcm", linkKey(secret), nonce);
		cipher.setAAD(associatedData);
		cipher.setAuthTag(packed.subarray(-16));
		const decrypted = Buffer.concat([cipher.update(packed.subarray(nonceBytes, -16)), cipher.final()]);
		const chatId = Number(decrypted.readBigUInt64BE());
		const expiresAt = decrypted.readUInt32BE(8) * 1e3;
		if (!Number.isSafeInteger(chatId) || chatId <= 0 || !allowExpired && expiresAt <= now) return null;
		return {
			chatId,
			id: nonce.toString("hex"),
			expiresAt
		};
	} catch {
		return null;
	}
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
// server/alert.ts
var keyspace = "bruh:{alert-v1}:";
var revokedKey = (id) => keyspace + "revoked:" + id;
var cooldownKey = (id) => keyspace + "cooldown:" + id;
var receiptKey = (id) => keyspace + "receipt:" + createHash("sha256").update(id).digest("hex");
var pending = "pending";
var cooldownMs = 12e4;
function codesFrom(body) {
	const codes = body.codes;
	return Array.isArray(codes) && codes.length >= 1 && codes.length <= 3 && codes.every((code) => typeof code === "string" && code.length <= 128) ? codes : null;
}
function mapLink(place) {
	if (typeof place !== "string" || place.length > 100) return null;
	const coordinate = /^https:\/\/maps\.google\.com\/\?q=(-?\d{1,2}(?:\.\d{1,6})?),(-?\d{1,3}(?:\.\d{1,6})?)$/.exec(place);
	return coordinate && Math.abs(Number(coordinate[1])) <= 90 && Math.abs(Number(coordinate[2])) <= 180 ? place : null;
}
function repeated(value) {
	if (value === pending) return telegramReply(202, {
		sent: 0,
		failed: 0,
		unknown: 0,
		pending: true
	});
	return telegramReply(200, JSON.parse(value));
}
async function claimDestination(storage, group, at) {
	const live = group.filter((link) => link.expiresAt > at);
	if (!live.length) return false;
	const states = await storage.read(live.flatMap(({ id }) => [revokedKey(id), cooldownKey(id)]));
	const eligible = live.filter((_, index) => states[index * 2] === null);
	if (!eligible.length || live.some((_, index) => states[index * 2] === null && states[index * 2 + 1] !== null)) return false;
	return storage.compareAndWrite(eligible.flatMap(({ id }) => [{
		key: revokedKey(id),
		value: null
	}, {
		key: cooldownKey(id),
		value: null
	}]), eligible.map(({ id, expiresAt }) => ({
		key: cooldownKey(id),
		value: "1",
		expiresAt: Math.min(expiresAt, at + cooldownMs)
	})));
}
function createAlertHandler({ storage, linkSecret, send, now = Date.now }) {
	return async (request) => {
		if (request.method !== "POST") return telegramReply(405, { error: "method_not_allowed" }, { Allow: "POST" });
		if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type") ?? "")) return telegramReply(415, { error: "bad_request" });
		const body = await readTelegramRequest(request, 4096);
		const codes = body && codesFrom(body);
		if (!body || !codes) return telegramReply(400, { error: "bad_request" });
		const links = /* @__PURE__ */ new Map();
		const at = now();
		let rejected = 0;
		for (const code of codes) {
			const link = readTelegramLink(code, linkSecret, at, body.action === "revoke");
			if (link) links.set(link.id, link);
			else rejected++;
		}
		try {
			if (body.action === "revoke") {
				if (rejected > 0) return telegramReply(400, { error: "invalid_link" });
				const writes = [...links.values()].filter(({ expiresAt }) => expiresAt > at).map(({ id, expiresAt }) => ({
					key: revokedKey(id),
					value: "1",
					expiresAt
				}));
				if (!(!writes.length || await storage.compareAndWrite([], writes))) return telegramReply(503, { error: "unavailable" });
				return telegramReply(200, { revoked: links.size });
			}
			if (body.action !== void 0 && body.action !== "send") return telegramReply(400, { error: "bad_request" });
			const { id, phrase } = body;
			const place = body.place === void 0 ? void 0 : mapLink(body.place);
			if (typeof id !== "string" || !/^[A-Za-z0-9_-]{22,64}$/.test(id) || typeof phrase !== "string" || !phrase.trim() || phrase.length > 200 || /[\p{Cc}\p{Cf}]/u.test(phrase) || place === null) return telegramReply(400, { error: "bad_request" });
			const key = receiptKey(id);
			const original = (await storage.read([key]))[0];
			if (original !== null) return repeated(original);
			if (!links.size) return telegramReply(200, {
				sent: 0,
				failed: rejected,
				unknown: 0
			});
			const expiresAt = Math.max(...[...links.values()].map((link) => link.expiresAt));
			if (!await storage.compareAndWrite([{
				key,
				value: null
			}], [{
				key,
				value: pending,
				expiresAt
			}])) return repeated((await storage.read([key]))[0] ?? pending);
			const message = place ? phrase.trim() + "\n" + place : phrase.trim();
			const destinations = /* @__PURE__ */ new Map();
			for (const link of links.values()) {
				const group = destinations.get(link.chatId) ?? [];
				group.push(link);
				destinations.set(link.chatId, group);
			}
			const results = await Promise.all([...destinations].map(async ([chatId, group]) => {
				try {
					if (!await claimDestination(storage, group, now())) return "failed";
					return await send(chatId, message);
				} catch {
					return "unknown";
				}
			}));
			const summary = {
				sent: 0,
				failed: rejected,
				unknown: 0
			};
			for (const result of results) summary[result]++;
			await storage.compareAndWrite([{
				key,
				value: pending
			}], [{
				key,
				value: JSON.stringify(summary),
				expiresAt
			}]);
			return telegramReply(200, summary);
		} catch {
			return telegramReply(503, { error: "unavailable" });
		}
	};
}
async function POST(request) {
	if (request.method !== "POST") return telegramReply(405, { error: "method_not_allowed" }, { Allow: "POST" });
	const { TELEGRAM_BOT_TOKEN, LINK_SECRET, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = process.env;
	if (!TELEGRAM_BOT_TOKEN || !LINK_SECRET || Buffer.byteLength(LINK_SECRET) < 32 || !UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) return telegramReply(503, { error: "not_configured" });
	try {
		return await createAlertHandler({
			storage: upstashKv(process.env),
			linkSecret: LINK_SECRET,
			send: telegramSender(TELEGRAM_BOT_TOKEN)
		})(request);
	} catch {
		return telegramReply(503, { error: "unavailable" });
	}
}
var alert_default = { fetch: POST };
export { POST, createAlertHandler, alert_default as default };
