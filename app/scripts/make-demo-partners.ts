import { mkdir, writeFile } from 'node:fs/promises';
import { generatePartnerKeys, sha256, wrapPrivateKey } from '../shared/report.ts';
import type { PartnerEntry } from '../shared/report-store.ts';

const fixtures = [
  { id: 'svc.ewla', name: 'Sample legal aid service (DEMO, not a real service)', staff: [
    { id: 'ewla.staff01', pass: 'ewla-demo-01' },
    { id: 'ewla.staff02', pass: 'ewla-demo-02' },
  ] },
  { id: 'demo.osc', name: 'Sample Zone One Stop Centre (SYNTHETIC)', staff: [
    { id: 'osc.staff01', pass: 'osc-demo-01' },
  ] },
];

const partners: PartnerEntry[] = await Promise.all(fixtures.map(async ({ id, name, staff }) => {
  const { publicJwk, privateJwk } = await generatePartnerKeys();
  return {
    id, name, publicJwk,
    staff: await Promise.all(staff.map(async (member) => ({
      id: member.id,
      passHash: await sha256(member.pass),
      wrapped: await wrapPrivateKey(privateJwk, member.pass),
    }))),
  };
}));
const directory = new URL('../content/demo/', import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(new URL('partners.json', directory), JSON.stringify(partners, null, 2) + '\n', { flag: 'wx' });
