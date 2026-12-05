import { describe, expect, it } from 'vitest';
import { contactStep, fillScreen, lookupNode, todayText, validContact, verifiedReferralText, type Menu } from './session';
import { verifiedPhones } from '../../../shared/chat/retrieve';

const menu: Menu = {
  root: { id: 'root', text: 'Demo menu', options: [{ key: '2', label: 'Health', next: 'health' }] },
  health: { id: 'health', text: 'Demo health menu', options: [
    { key: '1', label: 'Talk', next: 'talk' }, { key: '5', label: 'Contact', next: 'contact' },
  ] },
  talk: { id: 'talk', text: 'Fictional referral details', end: true },
  contact: { id: 'contact', text: 'Enter a fictional contact', end: true },
  contact_bad: { id: 'contact_bad', text: 'Try again', end: true },
  contact_has: { id: 'contact_has', text: 'Contact: {contact}', end: true },
  contact_saved: { id: 'contact_saved', text: 'Saved', end: true },
  contact_sent: { id: 'contact_sent', text: 'Simulation only. No message sent.', end: true },
  contact_removed: { id: 'contact_removed', text: 'Removed', end: true },
};

describe('USSD simulator', () => {
  it('shows a referral line only when its number has a checked directory entry', () => {
    const text = 'Checked demo service: 1234\nUnchecked demo service: 5678';
    const approved = verifiedPhones([
      { id: 'demo-a', nameKey: 'demo-a', phone: '1234', verified: true, checkedOn: '2026-12-05', source: 'Fictional fixture' },
      { id: 'demo-b', nameKey: 'demo-b', phone: '5678', verified: true },
    ]);
    expect(verifiedReferralText(text, approved)).toBe('Checked demo service: 1234');
    expect(verifiedReferralText(text, new Set())).toBe('');
  });

  it('follows menu options and ignores an unknown key', () => {
    const health = lookupNode(menu, menu.root, '2');
    expect(health?.id).toBe('health');
    expect(lookupNode(menu, health!, '1')?.id).toBe('talk');
    expect(lookupNode(menu, menu.root, '9')).toBeNull();
  });

  it('uses the Ethiopian date at midnight in Addis Ababa', () => {
    const before = new Date('2026-09-10T20:59:59Z');
    const after = new Date('2026-09-10T21:00:00Z');
    expect(todayText(before)).toContain('2018');
    expect(todayText(after)).toMatch(/Meskerem 1, 2019/);
    expect(fillScreen('{today} · {code} · {code}', 'DEMO-TEST', '', after)).toBe(todayText(after) + ' · DEMO-TEST · DEMO-TEST');
  });

  it('accepts only 9 to 13 digits and lets the user recover from invalid input', () => {
    expect(validContact('000000000')).toBe(true);
    expect(validContact('0000000000000')).toBe(true);
    expect(validContact('00000000')).toBe(false);
    expect(validContact('00000000000000')).toBe(false);
    expect(validContact('123#456789')).toBe(false);
    expect(contactStep(menu, menu.contact, '123', '')?.node.id).toBe('contact_bad');
    expect(contactStep(menu, menu.contact_bad, '000000000', '')).toMatchObject({
      node: { id: 'contact_saved' }, contact: '000000000',
    });
  });

  it('uses only the supplied in-memory contact and supports preview, change, and removal', () => {
    const contact = '000000000';
    const open = contactStep(menu, menu.health, '5', contact);
    expect(open?.node.id).toBe('contact_has');
    expect(contactStep(menu, open!.node, '1', contact)?.node.text).toContain('No message sent');
    expect(contactStep(menu, open!.node, '2', contact)).toMatchObject({ node: { id: 'contact' }, contact });
    expect(contactStep(menu, open!.node, '3', contact)).toMatchObject({ node: { id: 'contact_removed' }, contact: '' });
    expect(contactStep(menu, menu.health, '5', '')?.node.id).toBe('contact');
  });
});
