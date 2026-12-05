// ../shared/registry-store.ts
var PLACE_TYPES = [
	"one_stop_centre",
	"health_post",
	"clinic",
	"pharmacy",
	"safe_point",
	"safe_rest",
	"legal_aid",
	"school_office",
	"womens_association"
];
var SERVICES_OFFERED = [
	"health",
	"talk",
	"legal",
	"safe_place",
	"safe_rest"
];
var REG_LANGS = [
	"am",
	"om",
	"ti",
	"so",
	"en"
];
var VOLUNTEER_ROLES = [
	"walk_with_her",
	"safe_rest",
	"language_helper"
];
var ADMIN_USER = "admin";
var ADMIN_PASS = "admin-demo";
var SESSION_TTL_MS = 288e5;
var CODE_ALPHA = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function randHex(bytes = 8) {
	const u = new Uint8Array(bytes);
	globalThis.crypto.getRandomValues(u);
	return Array.from(u, (b) => b.toString(16).padStart(2, "0")).join("");
}
function makeOrgCode() {
	const u = /* @__PURE__ */ new Uint8Array(6);
	globalThis.crypto.getRandomValues(u);
	const s = Array.from(u, (b) => CODE_ALPHA[b % 32]).join("");
	return `ORG-${s.slice(0, 3)}-${s.slice(3)}`;
}
function isoDate(ms) {
	return new Date(ms).toISOString().slice(0, 10);
}
function oneYearLater(ms) {
	const d = new Date(ms);
	d.setUTCFullYear(d.getUTCFullYear() + 1);
	return d.toISOString().slice(0, 10);
}
function isRequalifyExpired(requalifyBy, nowMs) {
	if (!requalifyBy || !/^\d{4}-\d{2}-\d{2}$/.test(requalifyBy)) return true;
	return requalifyBy < isoDate(nowMs);
}
function toPublicPlace(p) {
	return {
		id: p.id,
		type: p.type,
		name: p.name,
		region: p.region,
		zone: p.zone,
		addressNote: p.addressNote,
		hours: p.hours,
		languages: [...p.languages],
		services: [...p.services],
		contactPhone: p.contactPhone,
		focalRole: p.focalRole,
		requalifyBy: p.requalifyBy ?? ""
	};
}
function createRegistryStore(now = Date.now, seed = {}) {
	const places = new Map((seed.places ?? []).map((p) => [p.id, p]));
	const volunteers = /* @__PURE__ */ new Map();
	for (const v of seed.volunteers ?? []) {
		const list = volunteers.get(v.orgId) ?? [];
		list.push(v);
		volunteers.set(v.orgId, list);
	}
	const secret = typeof process !== "undefined" && process.env?.REGISTRY_SECRET || "registry-demo-only";
	const keyP = globalThis.crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {
		name: "HMAC",
		hash: "SHA-256"
	}, false, ["sign"]);
	async function sign(text) {
		const mac = new Uint8Array(await globalThis.crypto.subtle.sign("HMAC", await keyP, new TextEncoder().encode(text)));
		return Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
	}
	async function makeToken(who) {
		const body = `${who}.${now() + SESSION_TTL_MS}.${randHex(4)}`;
		return `${body}.${await sign(body)}`;
	}
	async function readToken(token) {
		if (typeof token !== "string" || token.length > 300) return null;
		const cut = token.lastIndexOf(".");
		if (cut < 0) return null;
		const body = token.slice(0, cut);
		if (await sign(body) !== token.slice(cut + 1)) return null;
		const parts = body.split(".");
		if (parts.length !== 3 || Number(parts[1]) < now()) return null;
		return parts[0];
	}
	async function checkAdmin(token) {
		return await readToken(token) === "admin";
	}
	async function checkOrg(token) {
		const who = await readToken(token);
		if (!who || !who.startsWith("org:")) return null;
		const p = places.get(who.slice(4));
		if (!p || p.status !== "approved" || isRequalifyExpired(p.requalifyBy, now())) return null;
		return p;
	}
	function listPublicPlaces(filter = {}) {
		const t = now();
		const region = filter.region?.trim();
		const zone = filter.zone?.trim();
		const out = [];
		for (const p of places.values()) {
			if (p.status !== "approved") continue;
			if (isRequalifyExpired(p.requalifyBy, t)) continue;
			if (region && p.region !== region) continue;
			if (zone && p.zone !== zone) continue;
			out.push(toPublicPlace(p));
		}
		return out;
	}
	function applyPlace(raw) {
		if (!raw.type || !PLACE_TYPES.includes(raw.type)) return {
			ok: false,
			error: "Choose a place type."
		};
		if (!raw.name?.trim()) return {
			ok: false,
			error: "Organisation or place name is required."
		};
		if (!raw.region?.trim() || !raw.zone?.trim()) return {
			ok: false,
			error: "Region and zone are required."
		};
		if (!raw.contactPhone?.trim()) return {
			ok: false,
			error: "Organisation contact phone is required."
		};
		if (!raw.focalRole?.trim()) return {
			ok: false,
			error: "Focal person role is required."
		};
		if (!raw.languages?.length) return {
			ok: false,
			error: "Choose at least one language."
		};
		if (!raw.services?.length) return {
			ok: false,
			error: "Choose at least one service offered."
		};
		const ag = raw.agreements;
		if (!ag?.confidentiality || !ag?.consentBeforeContact || !ag?.trainingDoneOrPlanned) return {
			ok: false,
			error: "All three safety agreements must be ticked."
		};
		const t = now();
		const rec = {
			id: `reg-${randHex(6)}`,
			type: raw.type,
			name: raw.name.trim(),
			region: raw.region.trim(),
			zone: raw.zone.trim(),
			addressNote: (raw.addressNote ?? "").trim(),
			hours: (raw.hours ?? "").trim(),
			languages: raw.languages.filter((l) => REG_LANGS.includes(l)),
			services: raw.services.filter((s) => SERVICES_OFFERED.includes(s)),
			contactPhone: raw.contactPhone.trim(),
			focalRole: raw.focalRole.trim(),
			agreements: { ...ag },
			status: "submitted",
			submittedAt: t,
			updatedAt: t
		};
		places.set(rec.id, rec);
		return {
			ok: true,
			place: rec
		};
	}
	function reviewPlace(id, nextStatus, opts = {}) {
		const p = places.get(id);
		if (!p) return {
			ok: false,
			error: "Application not found."
		};
		if (nextStatus === "phone_check") {
			if (p.status !== "submitted" && p.status !== "phone_check") return {
				ok: false,
				error: "Only submitted applications can move to phone check."
			};
			p.status = "phone_check";
			p.updatedAt = now();
			return {
				ok: true,
				place: p
			};
		}
		if (nextStatus === "approved") {
			if (p.status !== "phone_check" && p.status !== "approved") return {
				ok: false,
				error: "Complete the phone check before approving."
			};
			const reqDate = opts.requalifyBy?.trim() || p.requalifyBy || oneYearLater(now());
			if (!/^\d{4}-\d{2}-\d{2}$/.test(reqDate)) return {
				ok: false,
				error: "Requalify date must be YYYY-MM-DD."
			};
			p.status = "approved";
			p.requalifyBy = reqDate;
			p.declineReason = void 0;
			if (!p.orgCode) p.orgCode = makeOrgCode();
			p.updatedAt = now();
			return {
				ok: true,
				place: p
			};
		}
		if (nextStatus === "declined") {
			if (!opts.reason?.trim()) return {
				ok: false,
				error: "A decline reason is required."
			};
			p.status = "declined";
			p.declineReason = opts.reason.trim();
			p.updatedAt = now();
			return {
				ok: true,
				place: p
			};
		}
		return {
			ok: false,
			error: "Unsupported status transition."
		};
	}
	function addVolunteerForOrg(org, raw) {
		if (!raw.role || !VOLUNTEER_ROLES.includes(raw.role)) return {
			ok: false,
			error: "Choose a volunteer role."
		};
		if (!raw.trainingDate?.trim()) return {
			ok: false,
			error: "Training date is required."
		};
		if (!raw.area?.trim()) return {
			ok: false,
			error: "Area (woreda or zone) is required."
		};
		if (!raw.dutyDays?.trim()) return {
			ok: false,
			error: "Duty days are required."
		};
		const v = {
			id: `vol-${randHex(6)}`,
			orgId: org.id,
			role: raw.role,
			trainingDate: raw.trainingDate.trim(),
			area: raw.area.trim(),
			dutyDays: raw.dutyDays.trim(),
			addedAt: now()
		};
		const list = volunteers.get(org.id) ?? [];
		list.unshift(v);
		volunteers.set(org.id, list);
		return {
			ok: true,
			volunteer: v
		};
	}
	async function handle(method, path, body = {}, query = {}) {
		if (method === "GET" && path === "/api/registry/places") return {
			status: 200,
			body: { places: listPublicPlaces(query) }
		};
		if (method === "POST" && path === "/api/registry/apply") {
			const res = applyPlace(body);
			if (!res.ok) return {
				status: 400,
				body: { error: res.error }
			};
			return {
				status: 201,
				body: { place: res.place }
			};
		}
		if (method === "POST" && path === "/api/registry/admin/login") {
			if (body.user === ADMIN_USER && body.pass === ADMIN_PASS) return {
				status: 200,
				body: { token: await makeToken("admin") }
			};
			return {
				status: 401,
				body: { error: "Wrong admin username or password." }
			};
		}
		if (method === "POST" && path === "/api/registry/admin/list") {
			if (!await checkAdmin(body.token)) return {
				status: 401,
				body: { error: "Sign in as admin first." }
			};
			return {
				status: 200,
				body: { places: Array.from(places.values()) }
			};
		}
		if (method === "POST" && path === "/api/registry/admin/review") {
			if (!await checkAdmin(body.token)) return {
				status: 401,
				body: { error: "Sign in as admin first." }
			};
			const res = reviewPlace(String(body.id ?? ""), body.status, {
				reason: typeof body.reason === "string" ? body.reason : void 0,
				requalifyBy: typeof body.requalifyBy === "string" ? body.requalifyBy : void 0
			});
			if (!res.ok) return {
				status: 400,
				body: { error: res.error }
			};
			return {
				status: 200,
				body: { place: res.place }
			};
		}
		if (method === "POST" && path === "/api/registry/org/login") {
			const code = typeof body.orgCode === "string" ? body.orgCode.trim().toUpperCase() : "";
			const t = now();
			const org = Array.from(places.values()).find((p) => p.orgCode?.toUpperCase() === code);
			if (!org || org.status !== "approved" || isRequalifyExpired(org.requalifyBy, t)) return {
				status: 401,
				body: { error: "Code not active. Only approved, in-date organisations can sign in." }
			};
			return {
				status: 200,
				body: {
					token: await makeToken("org:" + org.id),
					place: org
				}
			};
		}
		if (method === "POST" && path === "/api/registry/org/volunteers") {
			const org = await checkOrg(body.token);
			if (!org) return {
				status: 401,
				body: { error: "Organisation session not active." }
			};
			return {
				status: 200,
				body: { volunteers: volunteers.get(org.id) ?? [] }
			};
		}
		if (method === "POST" && path === "/api/registry/org/volunteers/add") {
			const org = await checkOrg(body.token);
			if (!org) return {
				status: 401,
				body: { error: "Organisation session not active." }
			};
			const res = addVolunteerForOrg(org, body);
			if (!res.ok) return {
				status: 400,
				body: { error: res.error }
			};
			return {
				status: 201,
				body: { volunteer: res.volunteer }
			};
		}
		return {
			status: 404,
			body: { error: "Not found" }
		};
	}
	return {
		handle,
		listPublicPlaces,
		applyPlace,
		reviewPlace
	};
}
// server/registry/[...route].ts
var t = Date.now();
var store = createRegistryStore(Date.now, {
	places: [
		{
			id: "reg-demo-01",
			type: "legal_aid",
			name: "Sample legal aid desk (SYNTHETIC, not a real service)",
			region: "addis-ababa",
			zone: "Kirkos",
			addressNote: "Near Stadium, ground floor office",
			hours: "Mon to Fri, 08:30 to 17:00",
			languages: [
				"am",
				"om",
				"ti",
				"en"
			],
			services: [
				"legal",
				"talk",
				"safe_place"
			],
			contactPhone: "+251-11-000-7711",
			focalRole: "Legal aid coordinator",
			agreements: {
				confidentiality: true,
				consentBeforeContact: true,
				trainingDoneOrPlanned: true
			},
			status: "approved",
			orgCode: "LEGAL-DEMO-01",
			requalifyBy: "2027-12-01",
			submittedAt: t - 864e5,
			updatedAt: t - 36e5
		},
		{
			id: "reg-demo-03",
			type: "clinic",
			name: "Sample health centre women desk (SYNTHETIC, not a real service)",
			region: "addis-ababa",
			zone: "Lideta",
			addressNote: "Ground floor, room 3",
			hours: "Every day, 08:00 to 20:00",
			languages: [
				"am",
				"om",
				"en"
			],
			services: ["health", "talk"],
			contactPhone: "+251-11-000-0103",
			focalRole: "Women desk nurse",
			agreements: {
				confidentiality: true,
				consentBeforeContact: true,
				trainingDoneOrPlanned: true
			},
			status: "approved",
			orgCode: "HEALTH-DEMO-02",
			requalifyBy: "2027-12-01",
			submittedAt: t - 1728e5,
			updatedAt: t - 72e5
		},
		{
			id: "reg-demo-02",
			type: "safe_point",
			name: "Mercato Women Cooperative Corner (SYNTHETIC)",
			region: "addis-ababa",
			zone: "Addis Ketema",
			addressNote: "Main textile lane, shop 14",
			hours: "Mon to Sat, 09:00 to 18:00",
			languages: ["am", "om"],
			services: ["safe_rest", "talk"],
			contactPhone: "+251-11-000-0102",
			focalRole: "Cooperative chair",
			agreements: {
				confidentiality: true,
				consentBeforeContact: true,
				trainingDoneOrPlanned: true
			},
			status: "submitted",
			submittedAt: t - 18e5,
			updatedAt: t - 18e5
		}
	],
	volunteers: [{
		id: "vol-demo-02",
		orgId: "reg-demo-03",
		role: "walk_with_her",
		trainingDate: "2026-11-20",
		area: "Lideta, Woreda 2",
		dutyDays: "Tue and Thu (daytime)",
		addedAt: t - 72e5
	}, {
		id: "vol-demo-01",
		orgId: "reg-demo-01",
		role: "walk_with_her",
		trainingDate: "2026-11-15",
		area: "Kirkos, Woreda 2",
		dutyDays: "Mon, Wed, Fri (daytime)",
		addedAt: t - 36e5
	}]
});
var json = (status, body) => new Response(JSON.stringify(body), {
	status,
	headers: {
		"Content-Type": "application/json",
		"Cache-Control": "no-store"
	}
});
var ____route__default = { async fetch(request) {
	const url = new URL(request.url);
	let body = {};
	if (request.method !== "GET") {
		const text = await request.text();
		if (text.length > 8192) return json(413, { error: "too_large" });
		try {
			body = text ? JSON.parse(text) : {};
		} catch {
			return json(400, { error: "bad json" });
		}
		if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "bad json" });
	}
	try {
		const p = url.searchParams.get("p");
		const path = p && /^[a-z]+(\/[a-z]+){0,2}$/.test(p) ? "/api/registry/" + p : url.pathname;
		const out = await store.handle(request.method, path, body, {
			region: url.searchParams.get("region") ?? void 0,
			zone: url.searchParams.get("zone") ?? void 0
		});
		return json(out.status, out.body);
	} catch {
		return json(503, { error: "unavailable" });
	}
} };
export { ____route__default as default };
