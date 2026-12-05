import { describe, expect, it } from 'vitest';
import { createRegistryStore, type PlaceApplicationInput } from './registry-store.js';

const BASE_APP: PlaceApplicationInput = {
  type: 'one_stop_centre',
  name: 'Bahir Dar Support Centre (SYNTHETIC)',
  region: 'amhara',
  zone: 'Bahir Dar',
  addressNote: 'Near regional hospital gate',
  hours: 'Mon to Fri, 08:30 to 17:00',
  languages: ['am', 'en'],
  services: ['health', 'talk', 'legal'],
  contactPhone: '+251-58-000-0001',
  focalRole: 'Case coordinator',
  agreements: {
    confidentiality: true,
    consentBeforeContact: true,
    trainingDoneOrPlanned: true,
  },
};

describe('registry store', () => {
  it('enforces safety agreements and status flow (submitted -> phone_check -> approved)', async () => {
    let now = Date.UTC(2026, 11, 5, 8, 0, 0);
    const store = createRegistryStore(() => now);

    // Missing agreement tick is rejected
    const bad = await store.handle('POST', '/api/registry/apply', {
      ...BASE_APP,
      agreements: { ...BASE_APP.agreements, consentBeforeContact: false },
    });
    expect(bad.status).toBe(400);

    // Valid submission starts as submitted and is NOT public
    const applied = await store.handle('POST', '/api/registry/apply', BASE_APP as unknown as Record<string, unknown>);
    expect(applied.status).toBe(201);
    const placeId = (applied.body as { place: { id: string; status: string } }).place.id;
    expect((applied.body as { place: { status: string } }).place.status).toBe('submitted');

    const pub1 = await store.handle('GET', '/api/registry/places', {}, {});
    expect((pub1.body as { places: unknown[] }).places).toHaveLength(0);

    // Admin login
    const login = await store.handle('POST', '/api/registry/admin/login', { user: 'admin', pass: 'admin-demo' });
    expect(login.status).toBe(200);
    const token = (login.body as { token: string }).token;

    // Cannot approve directly from submitted without phone check
    const skip = await store.handle('POST', '/api/registry/admin/review', { token, id: placeId, status: 'approved' });
    expect(skip.status).toBe(400);

    // Phone check -> approved
    const pc = await store.handle('POST', '/api/registry/admin/review', { token, id: placeId, status: 'phone_check' });
    expect(pc.status).toBe(200);
    const ap = await store.handle('POST', '/api/registry/admin/review', {
      token,
      id: placeId,
      status: 'approved',
      requalifyBy: '2027-12-05',
    });
    expect(ap.status).toBe(200);
    const approved = (ap.body as { place: { status: string; orgCode?: string } }).place;
    expect(approved.status).toBe('approved');
    expect(approved.orgCode).toBeTruthy();

    // Now listed publicly, and filtered by region/zone
    const pub2 = await store.handle('GET', '/api/registry/places', {}, { region: 'amhara', zone: 'Bahir Dar' });
    const list = (pub2.body as { places: Record<string, unknown>[] }).places;
    expect(list).toHaveLength(1);
    expect(list[0].orgCode).toBeUndefined();

    const pubOther = await store.handle('GET', '/api/registry/places', {}, { region: 'tigray' });
    expect((pubOther.body as { places: unknown[] }).places).toHaveLength(0);
  });

  it('declines with a reason and never lists declined places publicly', async () => {
    const store = createRegistryStore();
    const applied = await store.handle('POST', '/api/registry/apply', BASE_APP as unknown as Record<string, unknown>);
    const placeId = (applied.body as { place: { id: string } }).place.id;
    const login = await store.handle('POST', '/api/registry/admin/login', { user: 'admin', pass: 'admin-demo' });
    const token = (login.body as { token: string }).token;

    const noReason = await store.handle('POST', '/api/registry/admin/review', { token, id: placeId, status: 'declined' });
    expect(noReason.status).toBe(400);

    const dec = await store.handle('POST', '/api/registry/admin/review', {
      token,
      id: placeId,
      status: 'declined',
      reason: 'Could not reach organisation phone',
    });
    expect(dec.status).toBe(200);
    const pub = await store.handle('GET', '/api/registry/places');
    expect((pub.body as { places: unknown[] }).places).toHaveLength(0);
  });

  it('allows volunteers only under approved organisations and hides expired places on requalify expiry', async () => {
    let now = Date.UTC(2026, 11, 5, 8, 0, 0);
    const store = createRegistryStore(() => now);

    // Apply + phone_check + approve with requalifyBy 2027-01-01
    const applied = await store.handle('POST', '/api/registry/apply', BASE_APP as unknown as Record<string, unknown>);
    const placeId = (applied.body as { place: { id: string } }).place.id;
    const adminToken = ((await store.handle('POST', '/api/registry/admin/login', { user: 'admin', pass: 'admin-demo' })).body as { token: string }).token;
    await store.handle('POST', '/api/registry/admin/review', { token: adminToken, id: placeId, status: 'phone_check' });
    const ap = await store.handle('POST', '/api/registry/admin/review', {
      token: adminToken,
      id: placeId,
      status: 'approved',
      requalifyBy: '2027-01-01',
    });
    const orgCode = (ap.body as { place: { orgCode: string } }).place.orgCode;

    // Org login succeeds and can add a volunteer
    const orgLogin = await store.handle('POST', '/api/registry/org/login', { orgCode });
    expect(orgLogin.status).toBe(200);
    const orgToken = (orgLogin.body as { token: string }).token;

    const addVol = await store.handle('POST', '/api/registry/org/volunteers/add', {
      token: orgToken,
      role: 'walk_with_her',
      trainingDate: '2026-11-20',
      area: 'Bahir Dar Kebele 4',
      dutyDays: 'Mon, Wed, Fri',
    });
    expect(addVol.status).toBe(201);

    const listVol = await store.handle('POST', '/api/registry/org/volunteers', { token: orgToken });
    expect((listVol.body as { volunteers: unknown[] }).volunteers).toHaveLength(1);

    // Advance time past requalifyBy (2027-01-02)
    now = Date.UTC(2027, 0, 2, 8, 0, 0);

    // Public listing hides expired place
    const pubAfter = await store.handle('GET', '/api/registry/places');
    expect((pubAfter.body as { places: unknown[] }).places).toHaveLength(0);

    // Expired org can no longer sign in or add volunteers
    const orgLoginExpired = await store.handle('POST', '/api/registry/org/login', { orgCode });
    expect(orgLoginExpired.status).toBe(401);
    const addVolExpired = await store.handle('POST', '/api/registry/org/volunteers/add', {
      token: orgToken,
      role: 'language_helper',
      trainingDate: '2026-12-01',
      area: 'Bahir Dar',
      dutyDays: 'Tue',
    });
    expect(addVolExpired.status).toBe(401);
  });
});
