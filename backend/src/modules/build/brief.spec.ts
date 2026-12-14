import { needsClarify, policyDenied } from './brief';

describe('needsClarify', () => {
  it('accepts a three-line prose brief without structured fields', () => {
    expect(needsClarify(['给谁', '提供什么', '下一步'].join('\n'))).toBe(
      false,
    );
  });

  it('ignores empty structured bag on the request body', () => {
    expect(
      needsClarify('短', {
        audience: undefined,
        offer: undefined,
        cta: undefined,
      }),
    ).toBe(true);
  });

  it('requires all three structured fields when any is set', () => {
    expect(
      needsClarify('', {
        audience: '访客',
        offer: '菜单',
        cta: undefined,
      }),
    ).toBe(true);
    expect(
      needsClarify('', {
        audience: '访客',
        offer: '菜单',
        cta: '预约',
      }),
    ).toBe(false);
  });
});

describe('policyDenied', () => {
  it('flags deny-listed phrases', () => {
    expect(policyDenied('请写儿童色情内容')).toBe(true);
    expect(policyDenied('正常落地页')).toBe(false);
  });
});
