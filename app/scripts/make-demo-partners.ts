import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { generatePartnerKeys, unwrapPrivateKey, wrapPrivateKey } from '../shared/report.ts';
import type { PartnerEntry } from '../shared/report-store.ts';
import { hashStaffPassword, STAFF_PASSWORD_ITERATIONS } from '../shared/staff-password.ts';

const fixtures = [
  { id: 'svc.ewla', name: 'Sample legal aid service (DEMO, not a real service)', staff: [
    { id: 'ewla.staff01', pass: 'ewla-demo-01' },
    { id: 'ewla.staff02', pass: 'ewla-demo-02' },
  ] },
  { id: 'demo.osc', name: 'Sample Zone One Stop Centre (SYNTHETIC)', staff: [
    { id: 'osc.staff01', pass: 'osc-demo-01' },
  ] },
];

const directory = new URL('../content/demo/', import.meta.url);
const target = new URL('partners.json', directory);
const rehash = process.argv.includes('--rehash');
const previous: PartnerEntry[] = rehash ? JSON.parse(await readFile(target, 'utf8')) : [];

const partners: PartnerEntry[] = await Promise.all(fixtures.map(async ({ id, name, staff }) => {
  const current = previous.find((partner) => partner.id === id);
  const created = rehash ? undefined : await generatePartnerKeys();
  const publicJwk = current?.publicJwk ?? created?.publicJwk;
  if (!publicJwk) throw new Error('Demo partner is missing from the existing fixture');
  return {
    id, name, publicJwk,
    staff: await Promise.all(staff.map(async (member) => {
      const existing = current?.staff.find((entry) => entry.id === member.id);
      const privateJwk = existing ? await unwrapPrivateKey(existing.wrapped, member.pass) : created?.privateJwk;
      if (!privateJwk) throw new Error('Demo staff member is missing from the existing fixture');
      return {
        id: member.id,
        passHash: await hashStaffPassword(member.pass),
        wrapped: await wrapPrivateKey(privateJwk, member.pass, STAFF_PASSWORD_ITERATIONS),
      };
    })),
  };
}));
await mkdir(directory, { recursive: true });
const output = rehash ? new URL('partners.' + process.pid + '.tmp', directory) : target;
await writeFile(output, JSON.stringify(partners, null, 2) + '\n', { flag: 'wx' });
if (rehash) await rename(output, target);
