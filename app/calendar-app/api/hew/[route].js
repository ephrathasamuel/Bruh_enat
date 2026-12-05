import { pbkdf2, randomBytes as randomBytes$1, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
// ../shared/hew.ts
var HEW_DAY_MS = 864e5;
function hewFollowUp(now, urgent) {
	return now + HEW_DAY_MS * (urgent ? 1 : 3);
}
// ../shared/report.ts
var encode = new TextEncoder();
new TextDecoder();
encode.encode("ye-enat-report-v1");
var alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function randomBytes(size) {
	return crypto.getRandomValues(new Uint8Array(size));
}
function b64(bytes) {
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}
function makeCode() {
	let code = "";
	const limit = 248;
	while (code.length < 8) for (const byte of randomBytes(8 - code.length)) if (byte < limit) code += alphabet[byte % 31];
	return code.slice(0, 4) + "-" + code.slice(4);
}
var makeToken = () => b64(randomBytes(16));
async function sha256(text) {
	return b64(new Uint8Array(await crypto.subtle.digest("SHA-256", encode.encode(text))));
}
// ../shared/staff-password.ts
var STAFF_PASSWORD_ITERATIONS = 6e5;
var derive = promisify(pbkdf2);
var saltBytes = 16;
var hashBytes = 32;
var record = /^pbkdf2-sha256\$600000\$([0-9a-f]{32})\$([0-9a-f]{64})$/;
var dummySalt = Buffer.alloc(saltBytes);
var dummyHash = Buffer.alloc(hashBytes);
function digest(pass, salt) {
	return derive(pass, salt, STAFF_PASSWORD_ITERATIONS, hashBytes, "sha256");
}
async function hashStaffPassword(pass) {
	const salt = randomBytes$1(saltBytes);
	const hash = await digest(pass, salt);
	return [
		"pbkdf2-sha256",
		STAFF_PASSWORD_ITERATIONS,
		salt.toString("hex"),
		hash.toString("hex")
	].join("$");
}
async function verifyStaffPassword(pass, encoded) {
	const match = encoded && record.exec(encoded);
	const salt = match ? Buffer.from(match[1], "hex") : dummySalt;
	const expected = match ? Buffer.from(match[2], "hex") : dummyHash;
	const matches = timingSafeEqual(await digest(pass, salt), expected);
	return Boolean(match) && matches;
}
// ../shared/hew-store.ts
var HEW_SESSION_MS = 288e5;
var denied = {
	status: 401,
	body: { error: "unauthorized" }
};
var invalid = {
	status: 400,
	body: { error: "bad_request" }
};
var defaultWorkers = [{
	id: "hew.demo01",
	pass: "hew-demo-01"
}];
function createHewStore(now = Date.now, workers = defaultWorkers) {
	const sessions = /* @__PURE__ */ new Map();
	const cases = /* @__PURE__ */ new Map();
	const accounts = new Map(workers.map(({ id, pass }) => [id, hashStaffPassword(pass)]));
	async function handle(method, path, body = {}) {
		if (method !== "POST") return {
			status: 405,
			body: { error: "method_not_allowed" }
		};
		const at = now();
		for (const [key, session] of sessions) if (session.expiresAt <= at) sessions.delete(key);
		for (const [key, entry] of cases) if (entry.expiresAt <= at) cases.delete(key);
		if (path === "/api/hew/login") {
			const { workerId, pass } = body;
			if (typeof workerId !== "string" || workerId.length > 64 || typeof pass !== "string" || pass.length > 256) return denied;
			if (!await verifyStaffPassword(pass, await accounts.get(workerId))) return denied;
			const token = makeToken();
			const expiresAt = now() + HEW_SESSION_MS;
			sessions.set(await sha256(token), {
				workerId,
				expiresAt
			});
			return {
				status: 200,
				body: {
					token,
					expiresAt
				}
			};
		}
		const { session: token } = body;
		if (typeof token !== "string" || token.length !== 24) return denied;
		const key = await sha256(token);
		const session = sessions.get(key);
		if (!session || session.expiresAt <= now()) return denied;
		if (path === "/api/hew/logout") {
			sessions.delete(key);
			return {
				status: 200,
				body: { signedOut: true }
			};
		}
		if (path === "/api/hew/visit") {
			if (Object.keys(body).some((field) => ![
				"session",
				"privateRoom",
				"urgent",
				"choice"
			].includes(field))) return invalid;
			const { privateRoom, urgent, choice } = body;
			if (privateRoom !== true || typeof urgent !== "boolean" || choice !== "keep-code" && choice !== "conversation-concept") return invalid;
			let code = makeCode();
			while (cases.has(code)) code = makeCode();
			const value = {
				code,
				followUpAt: hewFollowUp(at, urgent),
				choice
			};
			cases.set(code, {
				workerId: session.workerId,
				value,
				expiresAt: at + 7 * HEW_DAY_MS
			});
			return {
				status: 201,
				body: value
			};
		}
		if (path === "/api/hew/cases") return {
			status: 200,
			body: [...cases.values()].filter((entry) => entry.workerId === session.workerId).map(({ value }) => value).sort((a, b) => a.followUpAt - b.followUpAt)
		};
		return {
			status: 404,
			body: { error: "not_found" }
		};
	}
	return { handle };
}
// server/hew/[route].ts
var store = createHewStore();
var json = (status, body) => new Response(JSON.stringify(body), {
	status,
	headers: {
		"Content-Type": "application/json",
		"Cache-Control": "no-store"
	}
});
var _route__default = { async fetch(request) {
	if (request.method !== "POST") return json(405, { error: "method_not_allowed" });
	if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return json(415, { error: "bad_request" });
	const text = await request.text();
	if (text.length > 2048) return json(413, { error: "too_large" });
	let body;
	try {
		body = JSON.parse(text);
	} catch {
		return json(400, { error: "bad_request" });
	}
	if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "bad_request" });
	try {
		const result = await store.handle("POST", new URL(request.url).pathname, body);
		return json(result.status, result.body);
	} catch {
		return json(503, { error: "unavailable" });
	}
} };
export { _route__default as default };
