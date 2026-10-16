import test from 'node:test';
import assert from 'node:assert/strict';

test('section focus applies only to a valid fragment on the current document', async () => {
  const { getLocalSectionId } = await import('../assets/js/navigation.js');
  const home = 'http://127.0.0.1:4173/';
  for (const [href, current, expected] of [
    ['#home', home, 'home'], ['/#home', home, 'home'],
    ['/nmunjai/', home, null], ['/#home', `${home}nmunjai/`, null],
    ['https://example.org/#home', home, null], ['?other#home', home, null],
    ['#a%20b', home, 'a b'], ['#%ZZ', home, null], ['', home, null],
    ['http://[', home, null],
  ]) assert.equal(getLocalSectionId(href, current), expected, href);
});
