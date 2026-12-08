import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { memoryStorage, THROWING_STORAGE } from '../test-support/memory-storage.ts';
import {
  applyInternalMarker,
  readOptedOut,
  usageLabel,
  writeOptedOut,
} from './usage-preference.ts';

describe('usage statistics preference', () => {
  test('a browser that never chose has usage statistics on', () => {
    assert.equal(readOptedOut(memoryStorage({})), false);
  });

  test('switching off is kept and read back as off', () => {
    const storage = memoryStorage({});

    writeOptedOut(storage, true);

    assert.equal(storage.getItem('sliding-puzzle:usage-statistics'), 'off');
    assert.equal(readOptedOut(storage), true);
  });

  test('switching back on removes the stored choice', () => {
    const storage = memoryStorage({ 'sliding-puzzle:usage-statistics': 'off' });

    writeOptedOut(storage, false);

    assert.equal(storage.getItem('sliding-puzzle:usage-statistics'), null);
    assert.equal(readOptedOut(storage), false);
  });

  test('a stored value that is not the known one counts as on', () => {
    assert.equal(readOptedOut(memoryStorage({ 'sliding-puzzle:usage-statistics': 'no' })), false);
  });

  test('storage that cannot be read counts as off, and writing to it does not throw', () => {
    writeOptedOut(THROWING_STORAGE, false);

    assert.equal(readOptedOut(THROWING_STORAGE), true);
  });

  test('the control says on or off', () => {
    assert.equal(usageLabel(false), 'Usage statistics: on');
    assert.equal(usageLabel(true), 'Usage statistics: off');
  });

  test('the site-wide opt-out from ciunkos.com/privacy counts as off', () => {
    assert.equal(readOptedOut(memoryStorage({ ph_optout: '1' })), true);
  });

  test('switching on here leaves the site-wide opt-out in place, so statistics stay off', () => {
    const storage = memoryStorage({ ph_optout: '1', 'sliding-puzzle:usage-statistics': 'off' });

    writeOptedOut(storage, false);

    assert.equal(storage.getItem('ph_optout'), '1');
    assert.equal(readOptedOut(storage), true);
  });

  test('a site-wide opt-out value other than 1 is not an opt-out', () => {
    assert.equal(readOptedOut(memoryStorage({ ph_optout: '0' })), false);
  });
});

describe('owner marker', () => {
  test('?i=1 marks this browser as the owner and is taken out of the address', () => {
    const storage = memoryStorage({});

    const marker = applyInternalMarker(storage, 'https://ciunkos.com/sliding-puzzle/?fps&i=1#top');

    assert.equal(storage.getItem('ph_internal'), '1');
    assert.deepEqual(marker, { internal: true, address: '/sliding-puzzle/?fps#top' });
  });

  test('?i=0 removes the mark and is taken out of the address', () => {
    const storage = memoryStorage({ ph_internal: '1' });

    const marker = applyInternalMarker(storage, 'https://ciunkos.com/sliding-puzzle/?i=0');

    assert.equal(storage.getItem('ph_internal'), null);
    assert.deepEqual(marker, { internal: false, address: '/sliding-puzzle/' });
  });

  test('without ?i a stored mark is kept and the address is left alone', () => {
    const storage = memoryStorage({ ph_internal: '1' });

    const marker = applyInternalMarker(storage, 'https://ciunkos.com/sliding-puzzle/?i=2');

    assert.deepEqual(marker, { internal: true, address: undefined });
  });

  test('a browser never marked is not the owner', () => {
    assert.deepEqual(
      applyInternalMarker(memoryStorage({}), 'https://ciunkos.com/sliding-puzzle/'),
      {
        internal: false,
        address: undefined,
      },
    );
  });

  test('storage that cannot be used is not the owner, and ?i still leaves the address', () => {
    assert.deepEqual(
      applyInternalMarker(THROWING_STORAGE, 'https://ciunkos.com/sliding-puzzle/?i=1'),
      {
        internal: false,
        address: '/sliding-puzzle/',
      },
    );
  });
});
