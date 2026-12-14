import { IMPLEMENTER_EXCLUDED_TOOLS } from '@atoms/agent';

describe('agent tool exclusions', () => {
  it('excludes execute, task, delete', () => {
    expect([...IMPLEMENTER_EXCLUDED_TOOLS].sort()).toEqual(
      ['delete', 'execute', 'task'].sort(),
    );
  });
});
