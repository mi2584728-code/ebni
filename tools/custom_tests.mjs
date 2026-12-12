// Merges the custom test maps and exposes the check runner under the key verify.mjs uses.
import A from './custom_a.mjs';
import B from './custom_b.mjs';
import C, { checkTest } from './custom_c.mjs';

const ALL = Object.assign({}, A, B, C, {
  __check__: (page, spec, ev) => checkTest({ page, ev }, spec)
});

export default ALL;
