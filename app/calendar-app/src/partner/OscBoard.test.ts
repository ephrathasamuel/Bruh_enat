import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { OscBoard } from './OscBoard';
import type { ReportPayload } from '../../../shared/report';

// Synthetic report, fictional data only.
const report = (over: Partial<ReportPayload>) => ({
  code: 'DEMO-1', needs: ['health'], urgency: 'days', lang: 'en', contact: 'none', ...over,
}) as ReportPayload;
const html = (r: ReportPayload) => renderToString(createElement(OscBoard, { report: r }));

describe('Virtual One Stop Centre board', () => {
  it('opens only the desks she asked for', () => {
    const out = html(report({ needs: ['health', 'legal'] }));
    expect(out).toContain('id="osc-s-health"');
    expect(out).toContain('id="osc-s-legal"');
    expect(out).not.toContain('id="osc-s-psychosocial"');
    expect(out).not.toContain('id="osc-s-safety"');
    expect(out.match(/She did not ask for this/g)?.length).toBe(2);
  });

  it('puts the health desk first when it is urgent', () => {
    expect(html(report({ urgency: 'now', needs: ['health'] }))).toContain('within 72 hours');
    expect(html(report({ urgency: 'now', needs: ['legal'] }))).not.toContain('within 72 hours');
    expect(html(report({ urgency: 'days', needs: ['health'] }))).not.toContain('within 72 hours');
  });

  it('says plainly that the board is not saved', () => {
    expect(html(report({}))).toContain('kept in this tab only');
  });
});
