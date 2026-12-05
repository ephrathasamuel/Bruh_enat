import { createHmac, pbkdf2, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { promisify } from "node:util";
// ../content/demo/partners.json
var partners_default = [
	{
		"id": "svc.ewla",
		"name": "Sample legal aid service (DEMO, not a real service)",
		"publicJwk": {
			"key_ops": [],
			"ext": true,
			"kty": "EC",
			"x": "uQ4uaQoIcPYIeDgSjQxvu-uBYSxNfTUbMUjQ1QEbfNw",
			"y": "akdWRNLxMvYG0E53ivOr8BDhrpC21fiwHyV1wBSm7jA",
			"crv": "P-256"
		},
		"staff": [{
			"id": "ewla.staff01",
			"passHash": "pbkdf2-sha256$600000$79fd286e874c7b4a39c86ca332a0fdc7$fa7c524a25d7ab49dd37f91e773b2ddb776060537b155968ad6a0c9a6d7c01b9",
			"wrapped": {
				"salt": "19s9LBXvqPwSpZldtg1xvA==",
				"iv": "L3BWWC5A9LI4yjKz",
				"ct": "cTk1rZL7x0ukPX0Jlaxzkg3p/m8VnUkAqw2t2jI9JVEA6UB1MuWOD1/P25tCWdRHfG26teOTC/++dxOUOv8pUWzLb0t9+QL/4D3HdsCk9pT6C69cWI/iwlFscSWKcRfK5NLfdVWjlWaLMof19LMapBF92mm0LkmLj9+akGiSluDypAqmGXWK2Lbu8Hmifjg3Yq9F0jkQFDE4XZ88JG5x2h95LJ7dGiJkTTKQ+sJ76LTGxcJIGVfkonELTlnHoK7vri1+gSwqMWbE+K5DRjcoJk0Q9vXje2dQM9whquPHU+yAtbrz",
				"iterations": 6e5
			}
		}, {
			"id": "ewla.staff02",
			"passHash": "pbkdf2-sha256$600000$0abadea81039efe74e60907c06f0b58d$cf300f0d0960fc0fec90013269cdabf4d9a3c950d9b0185f18d60377d61ab7ae",
			"wrapped": {
				"salt": "1YrWXNRH4Kl9VMFoqApxcA==",
				"iv": "/s1S/k3yu8CaKWqy",
				"ct": "WPSdTTIkDLrZD9Qw/wspRk3X7q3QGg6BdQIXTw0hLjhKnnx5iSepe5ecQpnu5bK0NtWoM979nyvrOMXqbp+21xGuJ/9tmvnkHkh3WRdE8pmYg4SS4kQzmlBDQgiGQUPyeEBtUo+PCVUMavkGoHItKt5S+Xkrj6w6EFOWdfxfBr3FjdebCvbaDddj8kv6LfK2RFV153M5aSJ075rfN1+2QPLFm7QIKeSUP45mJ7CawW0Am9ia3GIzbqDnOmPHrSgZEnPPAtGJEIH9WQkFoMGM7Rl80tbh/UsBnFXPDR4UBapqIrRd",
				"iterations": 6e5
			}
		}]
	},
	{
		"id": "demo.osc",
		"name": "Sample Zone One Stop Centre (SYNTHETIC)",
		"publicJwk": {
			"key_ops": [],
			"ext": true,
			"kty": "EC",
			"x": "Li8k_BLavTKie0A1rsOBoG99wg_GfA4dOiPnaqVl1n4",
			"y": "uLVo7kg7t-qgQnf26U2HYUkEASMu42uYyavP91FwbzQ",
			"crv": "P-256"
		},
		"staff": [{
			"id": "osc.staff01",
			"passHash": "pbkdf2-sha256$600000$f4bd4a5edde7b116ad7f6319d45915e9$c4775ae1b3fb02bb809c5b2080229837a38e518176604cd2b448576b0edbf17b",
			"wrapped": {
				"salt": "iK+SCZ/FGgAMnHuLjZlQWA==",
				"iv": "a/QUeSgNxdTabLZe",
				"ct": "0KYog0aRov+uOfpdv6wQBieX/nLKZp0RP2XLUvSFkwjkvNdZAwQNd6Hp3MMzVbsTMNkHiKdZn9EtMXKPiADIo9LRAr7/6pWYUrCzimltHGAQzV8+en+RzWOboceJ+SpFejKDCk9tevoKloWvRf4/sWaknkYA3pCAsLqL1k41wmFyy+otQqav3ZeexFmctJ4EtDUP14ErtluRBUq8POkG0ikxD6e1EDmk0Eo460bMtpfsHXMW9GaRarEcM6GQ//bQfo+kSJARxoYi6HdLTrChNE4rPQymCqptn/SV7eR8/qcNwMez",
				"iterations": 6e5
			}
		}]
	},
	{
		"id": "org.school",
		"name": "Sample college gender office (SYNTHETIC, school reports)",
		"publicJwk": {
			"key_ops": [],
			"ext": true,
			"kty": "EC",
			"x": "FMiGkv3L0PciM1OpQdYByWB1tn1xn-p4mGl1mq17Ka8",
			"y": "m34l6JLBvTxFGpVZ5Dtq1LqNwp-vUFlIUaJG_p-iLHQ",
			"crv": "P-256"
		},
		"staff": [{
			"id": "school.staff01",
			"passHash": "pbkdf2-sha256$600000$53fe0ca29349c5350382e8ffb3491143$ba5b0cb7082df4d57481e8482ca5f80fecf1e8402e9cf0d45740117b3f890ee1",
			"wrapped": {
				"salt": "emhkYqHw0fQQhzWOSK8wow==",
				"iv": "5b1RQ7V6INqiV3Vw",
				"ct": "iBH6P095iHkBc23FlRNITLpqqTgUEhRO5FYTfRc5W2yjAVNVsEaSuOlNl6sDQ3QNL0OKYMQgjy0zWXp9/2BMJAqf1wRidDRDQIJG3J1mk8hNLB4CaH9sMlSV+kRi6xdNwarAB5ULPaU6AZ1FntQSVF0/y8pXOuf0GbnvvW9HxJ61RNKcPEWB3xFIL+KxCcFO9uik6EHxYnfkqKRLsQdhur7vMUCvsR5+D6ecBrBCGtWk9reGy27ej2KrAEoq2r+WEvBpbzy8T8RXXHig87duqKasZ3ZjSjT+dGNjzD7wJ/X6m+3r",
				"iterations": 6e5
			}
		}]
	},
	{
		"id": "org.work",
		"name": "Sample factory safe desk (SYNTHETIC, workplace reports)",
		"publicJwk": {
			"key_ops": [],
			"ext": true,
			"kty": "EC",
			"x": "0gyLBgxwQ8AXLadp9Zuvi4fQCkWEOyxQJUqU9dPMvJg",
			"y": "FhnzFH1u6jV41lg2Mzf6TO8LwjEw8dlx2LifTtbDn9Q",
			"crv": "P-256"
		},
		"staff": [{
			"id": "work.staff01",
			"passHash": "pbkdf2-sha256$600000$27048d394b0cacb981c28cf1fd4e23e9$d153c70bed253a23c84c3d998bcbcf1bdebd4821a4557814121e7cf2150a1f80",
			"wrapped": {
				"salt": "ZyEBydKIYIBVfg95LOL+9w==",
				"iv": "e5Rb8EgElyHWQOb3",
				"ct": "p00PjYIYQHgV4tzSFfZRD2NtfVDOt6SUrP5zpFwAHrqIdr3Y7X44fz9Jh7sMxUXcKvSSDoJotmrVvKyR69fz3/jd52GAPiSQSqiJE2YnZEuts8637svrvaJzZWoH1BLt1DX5dF/Xa2b4Fpa0e5c+nF3FlOfdRiRdHBpuVrJa19MbCDW2X3nWeQz8li9Jxv+6LOGusHWwIHcB/NypXPRLjyuO7+Ye9L/N1YhJms4dj42rn1FGC9A2hEIUv7DR0lSe1LYlkPMulpQ0JZllVBfR6BvNz6MYSVDvl/CEGO7FjaMu7uA/",
				"iterations": 6e5
			}
		}]
	}
];
// ../shared/kv.ts
function memoryKv(now = Date.now) {
	const entries = /* @__PURE__ */ new Map();
	function get(key) {
		const entry = entries.get(key);
		if (!entry) return null;
		if (entry.expiresAt > now()) return entry.value;
		entries.delete(key);
		return null;
	}
	return {
		async read(keys) {
			return keys.map(get);
		},
		async compareAndWrite(checks, changes) {
			if (checks.some(({ key, value }) => get(key) !== value)) return false;
			for (const change of changes) if (change.value === null) entries.delete(change.key);
			else entries.set(change.key, change);
			return true;
		},
		async list(prefix) {
			return [...entries.keys()].filter((key) => key.startsWith(prefix) && get(key) !== null);
		}
	};
}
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
// ../shared/report.ts
var encode = new TextEncoder();
new TextDecoder();
encode.encode("ye-enat-report-v1");
function randomBytes(size) {
	return crypto.getRandomValues(new Uint8Array(size));
}
function b64(bytes) {
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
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
async function verifyStaffPassword(pass, encoded) {
	const match = encoded && record.exec(encoded);
	const salt = match ? Buffer.from(match[1], "hex") : dummySalt;
	const expected = match ? Buffer.from(match[2], "hex") : dummyHash;
	const matches = timingSafeEqual(await digest(pass, salt), expected);
	return Boolean(match) && matches;
}
// ../shared/partner-workflow.ts
var referralServices = {
	health: "demo.osc",
	legal: "svc.ewla"
};
// ../shared/report-store.ts
var REPORT_TTL_MS = 864e5;
var STATUS_TTL_MS = 7 * REPORT_TTL_MS;
var SESSION_TTL_MS = 36e5;
var keyspace = "bruh:{report-v1}:";
var statusKey = (id) => keyspace + "status:" + id;
var envelopeKey = (id) => keyspace + "envelope:" + id;
var partnerIndex = (id) => keyspace + "inbox:" + Buffer.from(id).toString("base64url") + ":";
var sessionKey = (digest) => keyspace + "session:" + digest;
var statusChange = (id, report) => ({
	key: statusKey(id),
	value: JSON.stringify(report),
	expiresAt: report.sentAt + STATUS_TTL_MS
});
var bad = {
	status: 400,
	body: { error: "bad_request" }
};
var missing = {
	status: 404,
	body: { error: "not_found" }
};
var unauthorized = {
	status: 401,
	body: { error: "unauthorized" }
};
var conflict = {
	status: 409,
	body: { error: "conflict" }
};
var forbidden = {
	status: 403,
	body: { error: "not_allowed" }
};
var referralPartners = new Set(Object.values(referralServices));
function isHash(value) {
	return typeof value === "string" && /^[A-Za-z0-9+/]{43}=$/.test(value);
}
function isCoordinate(value) {
	return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
}
function isEnvelope(value) {
	if (!value || typeof value !== "object") return false;
	const envelope = value;
	const key = envelope.epk;
	return envelope.v === 1 && !!key && key.kty === "EC" && key.crv === "P-256" && isCoordinate(key.x) && isCoordinate(key.y) && !("d" in key) && typeof envelope.salt === "string" && /^[A-Za-z0-9+/]{22}==$/.test(envelope.salt) && typeof envelope.iv === "string" && /^[A-Za-z0-9+/]{16}$/.test(envelope.iv) && typeof envelope.ct === "string" && envelope.ct.length >= 24 && envelope.ct.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(envelope.ct);
}
function statusOf(report) {
	return report.reason ? {
		state: report.state,
		reason: report.reason
	} : { state: report.state };
}
function stepsOf(report) {
	if (report.steps?.length) return report.steps;
	return report.state === "sent" ? ["sent"] : ["sent", report.state];
}
function changeState(report, state) {
	if (report.state === state) return;
	report.steps = [...stepsOf(report), state];
	report.state = state;
}
function safeEnvelope(envelope) {
	const { x, y } = envelope.epk;
	return {
		v: 1,
		epk: {
			kty: "EC",
			crv: "P-256",
			x,
			y
		},
		salt: envelope.salt,
		iv: envelope.iv,
		ct: envelope.ct
	};
}
function createReportStore(partners, now = Date.now, storage) {
	const kv = storage ?? memoryKv(now);
	const partnerById = new Map(partners.map((partner) => [partner.id, partner]));
	const events = [];
	const access = [];
	function log(event, at) {
		if (!storage) events.push({
			event,
			at
		});
	}
	function snapshot(id, metadata, ciphertext) {
		if (metadata === null) return null;
		const report = JSON.parse(metadata);
		const active = report.state === "sent" || report.state === "seen" || report.state === "accepted" || report.state === "in-progress";
		const envelope = active && ciphertext !== null && now() < report.sentAt + 864e5 ? JSON.parse(ciphertext) : null;
		if (active && !envelope) changeState(report, "expired");
		return {
			report,
			envelope,
			checks: [{
				key: statusKey(id),
				value: metadata
			}, {
				key: envelopeKey(id),
				value: ciphertext
			}]
		};
	}
	async function readReport(id) {
		const [metadata, ciphertext] = await kv.read([statusKey(id), envelopeKey(id)]);
		return snapshot(id, metadata, ciphertext);
	}
	async function readPartnerReports(partnerId, withEnvelopes) {
		const prefix = partnerIndex(partnerId);
		const ids = (await kv.list(prefix)).map((key) => key.slice(prefix.length)).filter(isHash);
		const result = [];
		for (let offset = 0; offset < ids.length; offset += 16) {
			const batch = ids.slice(offset, offset + 16);
			const values = await kv.read(batch.flatMap((id) => withEnvelopes ? [statusKey(id), envelopeKey(id)] : [statusKey(id)]));
			for (const [index, id] of batch.entries()) if (withEnvelopes) {
				const current = snapshot(id, values[index * 2], values[index * 2 + 1]);
				if (current?.report.partnerId === partnerId) result.push({
					id,
					report: current.report,
					envelope: current.envelope
				});
			} else if (values[index] !== null) {
				const report = JSON.parse(values[index]);
				if (report.partnerId === partnerId) result.push({
					id,
					report,
					envelope: null
				});
			}
		}
		return result;
	}
	async function handle(method, path, body = {}) {
		const at = now();
		if (method === "GET" && path === "/api/partner/list") return {
			status: 200,
			body: partners.map(({ id, name, publicJwk }) => ({
				id,
				name,
				publicJwk
			}))
		};
		if (method !== "POST") return missing;
		if (path === "/api/report/send") {
			if (JSON.stringify(body).length > 64e3) return {
				status: 413,
				body: { error: "too_large" }
			};
			const { codeHash, tokenHash, partnerId, envelope, allowForwarding } = body;
			if (!isHash(codeHash) || !isHash(tokenHash) || typeof partnerId !== "string" || !partnerById.has(partnerId) || !isEnvelope(envelope) || allowForwarding !== void 0 && typeof allowForwarding !== "boolean") return bad;
			const report = {
				tokenHash,
				partnerId,
				allowForwarding: allowForwarding === true,
				sentAt: at,
				state: "sent",
				access: [],
				steps: ["sent"]
			};
			if (await kv.compareAndWrite([{
				key: statusKey(codeHash),
				value: null
			}], [
				statusChange(codeHash, report),
				{
					key: envelopeKey(codeHash),
					value: JSON.stringify(safeEnvelope(envelope)),
					expiresAt: at + 864e5
				},
				{
					key: partnerIndex(partnerId) + codeHash,
					value: "1",
					expiresAt: at + 6048e5
				}
			])) log("report.sent", at);
			else {
				const [value] = await kv.read([statusKey(codeHash)]);
				if (value === null) throw new Error("Report changed during submission");
				const existing = JSON.parse(value);
				if (existing.partnerId !== partnerId || existing.tokenHash !== tokenHash) return conflict;
			}
			return {
				status: 201,
				body: { state: "sent" }
			};
		}
		if (path === "/api/report/status" || path === "/api/report/withdraw") {
			const { codeHash, token } = body;
			if (!isHash(codeHash) || typeof token !== "string" || token.length !== 24) return missing;
			const digest = await sha256(token);
			for (let attempt = 0; attempt < 4; attempt++) {
				const current = await readReport(codeHash);
				if (!current || current.report.tokenHash !== digest) return missing;
				const { report, envelope, checks } = current;
				const destination = report.referralId ? await readReport(report.referralId) : null;
				const answer = () => ({
					...statusOf(report),
					...body.details === true && {
						steps: stepsOf(report),
						...destination && { referral: {
							to: partnerById.get(destination.report.partnerId)?.name ?? destination.report.partnerId,
							steps: stepsOf(destination.report)
						} }
					}
				});
				if (!path.endsWith("/withdraw") || !envelope && !destination?.envelope) return {
					status: 200,
					body: answer()
				};
				changeState(report, "withdrawn");
				const changes = [statusChange(codeHash, report), {
					key: envelopeKey(codeHash),
					value: null
				}];
				if (report.referralId && destination?.envelope) {
					changeState(destination.report, "withdrawn");
					checks.push(...destination.checks);
					changes.push(statusChange(report.referralId, destination.report), {
						key: envelopeKey(report.referralId),
						value: null
					});
				}
				if (await kv.compareAndWrite(checks, changes)) {
					log("report.withdrawn", at);
					return {
						status: 200,
						body: answer()
					};
				}
			}
			throw new Error("Report changed during withdrawal");
		}
		if (path === "/api/partner/login") {
			const { partnerId, staffId, pass } = body;
			if (typeof partnerId !== "string" || typeof pass !== "string" || pass.length > 256) return unauthorized;
			const partner = partnerById.get(partnerId);
			const staff = partner?.staff.find(({ id }) => id === staffId);
			if (!await verifyStaffPassword(pass, staff?.passHash) || !partner || !staff) return unauthorized;
			const token = makeToken();
			const expiresAt = now() + SESSION_TTL_MS;
			const key = sessionKey(await sha256(token));
			const session = {
				partnerId,
				staffId: staff.id,
				expires: expiresAt
			};
			if (!await kv.compareAndWrite([{
				key,
				value: null
			}], [{
				key,
				value: JSON.stringify(session),
				expiresAt
			}])) throw new Error("Session collision");
			return {
				status: 200,
				body: {
					token,
					wrapped: staff.wrapped,
					name: partner.name,
					expiresAt
				}
			};
		}
		const token = body.session;
		if (typeof token !== "string" || token.length !== 24) return unauthorized;
		const key = sessionKey(await sha256(token));
		const [value] = await kv.read([key]);
		if (value === null) return unauthorized;
		const session = JSON.parse(value);
		if (session.expires <= now()) return unauthorized;
		if (path === "/api/partner/logout") {
			await kv.compareAndWrite([{
				key,
				value
			}], [{
				key,
				value: null
			}]);
			return {
				status: 200,
				body: { signedOut: true }
			};
		}
		if (path === "/api/partner/inbox") {
			const reports = await readPartnerReports(session.partnerId, true);
			if ((await kv.read([key]))[0] !== value) return unauthorized;
			return {
				status: 200,
				body: reports.map(({ id, report, envelope }) => ({
					id,
					...statusOf(report),
					sentAt: report.sentAt,
					envelope,
					allowForwarding: report.allowForwarding === true
				}))
			};
		}
		if (path === "/api/partner/access") {
			const reports = await readPartnerReports(session.partnerId, false);
			if ((await kv.read([key]))[0] !== value) return unauthorized;
			return {
				status: 200,
				body: reports.flatMap(({ report }) => report.access).sort((a, b) => a.at - b.at)
			};
		}
		if (path !== "/api/partner/action") return missing;
		const { id, action, reason } = body;
		if (!isHash(id)) return bad;
		if (action !== "open" && action !== "accepted" && action !== "in-progress" && action !== "referred" && action !== "declined" && action !== "done") return bad;
		const current = await readReport(id);
		if (!current || current.report.partnerId !== session.partnerId) return missing;
		const { report, envelope, checks } = current;
		if (!envelope) {
			if (action === "referred" && report.state === "referred" && report.referralId && typeof body.to === "string" && (await readReport(report.referralId))?.report.partnerId === body.to) {
				if ((await kv.read([key]))[0] !== value) return unauthorized;
				return {
					status: 200,
					body: statusOf(report)
				};
			}
			return conflict;
		}
		const extraChanges = [];
		if (action === "open") {
			if (report.state === "sent") changeState(report, "seen");
		} else if (action === "accepted" && (report.state === "sent" || report.state === "seen")) changeState(report, action);
		else if (action === "in-progress" && report.state === "accepted") changeState(report, action);
		else if (action === "referred" && report.state === "in-progress") {
			if (!report.allowForwarding) return forbidden;
			const { to, envelope: forwarded } = body;
			if (typeof to !== "string" || !referralPartners.has(to) || !partnerById.has(to) || to === report.partnerId || !isEnvelope(forwarded)) return bad;
			if (JSON.stringify(body).length > 64e3) return {
				status: 413,
				body: { error: "too_large" }
			};
			const referralId = await sha256("referral:" + id);
			const destination = {
				partnerId: to,
				tokenHash: report.tokenHash,
				sentAt: report.sentAt,
				allowForwarding: false,
				state: "sent",
				steps: ["sent"],
				access: []
			};
			checks.push({
				key: statusKey(referralId),
				value: null
			});
			extraChanges.push(statusChange(referralId, destination), {
				key: envelopeKey(referralId),
				value: JSON.stringify(safeEnvelope(forwarded)),
				expiresAt: report.sentAt + REPORT_TTL_MS
			}, {
				key: partnerIndex(to) + referralId,
				value: "1",
				expiresAt: report.sentAt + STATUS_TTL_MS
			});
			report.referralId = referralId;
			changeState(report, action);
		} else if (action === "done" && report.state === "in-progress") changeState(report, action);
		else if (action === "declined" && (report.state === "sent" || report.state === "seen")) {
			if (reason !== "full" && reason !== "not-right" && reason !== "outside-area") return bad;
			changeState(report, action);
			report.reason = reason;
		} else return conflict;
		const entry = {
			staffId: session.staffId,
			ref: id.slice(0, 8),
			action,
			at
		};
		report.access = [...report.access, entry].slice(-100);
		const changes = [statusChange(id, report), ...extraChanges];
		if (action === "done" || action === "declined" || action === "referred") changes.push({
			key: envelopeKey(id),
			value: null
		});
		if (!await kv.compareAndWrite([...checks, {
			key,
			value
		}], changes)) return (await kv.read([key]))[0] === value ? conflict : unauthorized;
		if (!storage) access.push(entry);
		log("report." + action, at);
		return {
			status: 200,
			body: statusOf(report)
		};
	}
	return {
		handle,
		events,
		access
	};
}
// ../shared/report-http.ts
var maxBody = 64e3;
function reply(body, status, headers = {}) {
	return Response.json(body, {
		status,
		headers: {
			"Cache-Control": "no-store",
			...headers
		}
	});
}
async function readBody(request) {
	const reader = request.body?.getReader();
	if (!reader) return {};
	const decoder = new TextDecoder();
	let text = "";
	let size = 0;
	try {
		while (true) {
			const chunk = await reader.read();
			if (chunk.done) break;
			size += chunk.value.byteLength;
			if (size > maxBody) {
				reader.cancel().catch(() => void 0);
				return null;
			}
			text += decoder.decode(chunk.value, { stream: true });
		}
	} finally {
		reader.releaseLock();
	}
	const result = JSON.parse(text + decoder.decode());
	if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("Invalid request");
	return result;
}
function reportHandler(method, path, connect, allow = async () => true) {
	return async (request) => {
		if (request.method !== method) return reply({ error: "method_not_allowed" }, 405, { Allow: method });
		let body = {};
		if (method === "POST") {
			if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type") ?? "")) return reply({ error: "bad_request" }, 415);
			if (Number(request.headers.get("Content-Length")) > maxBody) return reply({ error: "too_large" }, 413);
			try {
				body = await readBody(request);
			} catch {
				return reply({ error: "bad_request" }, 400);
			}
			if (!body) return reply({ error: "too_large" }, 413);
		}
		try {
			if (!await allow(request)) return reply({ error: "rate" }, 429);
			const result = await connect().handle(method, path, body);
			return reply(result.body, result.status);
		} catch (error) {
			const message = error instanceof Error ? error.message : "";
			return reply({ error: "unavailable" }, 503, { "X-Setup": message.includes("valid link") ? "storage-url-invalid; check for quotes or spaces" : message.includes("keys missing") ? "storage-keys-missing" : message.includes("https") ? "storage-url-not-https; starts-with=" + (message.split("found ")[1] ?? "?") : "storage-refused-or-down" });
		}
	};
}
function reportVercelRoute(method, path) {
	const login = path === "/api/partner/login";
	return { fetch: reportHandler(method, path, () => createReportStore(partners_default, Date.now, upstashKv(process.env)), login || path === "/api/report/send" ? async (request) => {
		const ip = request.headers.get("x-vercel-forwarded-for")?.trim();
		const secret = process.env.UPSTASH_REDIS_REST_TOKEN;
		if (!ip || !isIP(ip) || !secret) throw new Error("Rate limiting unavailable");
		const bucket = login ? "login" : "send";
		const digest = createHmac("sha256", secret).update("report:" + bucket + ":" + ip.toLowerCase()).digest("hex");
		return await upstashKv(process.env).increment("report:rate:" + bucket + ":" + digest, login ? 60 : 3600) <= (login ? 12 : 20);
	} : void 0) };
}
// server/partner/[route].ts
var routes = {
	"/api/partner/access": reportVercelRoute("POST", "/api/partner/access"),
	"/api/partner/action": reportVercelRoute("POST", "/api/partner/action"),
	"/api/partner/inbox": reportVercelRoute("POST", "/api/partner/inbox"),
	"/api/partner/list": reportVercelRoute("GET", "/api/partner/list"),
	"/api/partner/login": reportVercelRoute("POST", "/api/partner/login"),
	"/api/partner/logout": reportVercelRoute("POST", "/api/partner/logout")
};
var _route__default = { fetch(request) {
	const route = routes[new URL(request.url).pathname];
	return route ? route.fetch(request) : new Response(JSON.stringify({ error: "not_found" }), {
		status: 404,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store"
		}
	});
} };
export { _route__default as default };
