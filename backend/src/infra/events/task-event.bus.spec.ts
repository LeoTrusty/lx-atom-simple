import { truncateForNotify } from './task-event-wire';

describe('truncateForNotify', () => {
  it('truncates long text-delta', () => {
    const text = 'x'.repeat(5000);
    const out = truncateForNotify({ kind: 'text-delta', text });
    expect(out.kind).toBe('text-delta');
    if (out.kind === 'text-delta') {
      expect(out.text.length).toBeLessThan(text.length);
      expect(out.text.endsWith('…')).toBe(true);
    }
  });

  it('passes short events through', () => {
    const ev = { kind: 'status' as const, status: 'succeeded' as const };
    expect(truncateForNotify(ev)).toEqual(ev);
  });
});
