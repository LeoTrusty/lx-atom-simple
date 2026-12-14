import { rewriteRootAbsoluteUrls } from './rewrite-urls';

describe('rewriteRootAbsoluteUrls', () => {
  it('rewrites html root-absolute href/src onto mount', () => {
    const html =
      '<link href="/styles.css"/><a href="/menu.html">m</a><img src="/a.png"/>';
    const out = rewriteRootAbsoluteUrls(html, '/v1/hosting/preview/REV');
    expect(out).toContain('href="/v1/hosting/preview/REV/styles.css"');
    expect(out).toContain('href="/v1/hosting/preview/REV/menu.html"');
    expect(out).toContain('src="/v1/hosting/preview/REV/a.png"');
  });

  it('does not rewrite protocol-relative or absolute urls', () => {
    const html =
      '<link href="//cdn.example/x.css"/><a href="https://x.test/y">';
    const out = rewriteRootAbsoluteUrls(html, '/v1/hosting/preview/REV');
    expect(out).toContain('href="//cdn.example/x.css"');
    expect(out).toContain('href="https://x.test/y"');
  });

  it('rewrites css url(/…)', () => {
    const css = 'body{background:url(/img/bg.png)}';
    const out = rewriteRootAbsoluteUrls(css, '/v1/hosting/preview/REV');
    expect(out).toContain('url(/v1/hosting/preview/REV/img/bg.png)');
  });
});
