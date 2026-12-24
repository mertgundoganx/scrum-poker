import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { roomSetupFromQuery } from '@/lib/roomLink';

describe('a link that sets a new room up', () => {
  test('names the room and picks the deck', () => {
    assert.deepEqual(roomSetupFromQuery('?name=Sprint+42&deck=fibonacci'), { name: 'Sprint 42', deck: 'fibonacci' });
    assert.deepEqual(roomSetupFromQuery('?deck=tshirt'), { deck: 'tshirt' });
    assert.deepEqual(roomSetupFromQuery(''), {});
  });

  test('a custom deck comes with its cards', () => {
    assert.deepEqual(roomSetupFromQuery('?deck=custom&cards=S,M,L'), { deck: 'custom', cards: 'S, M, L' });
    assert.deepEqual(roomSetupFromQuery('?cards=1,2,3'), { deck: 'custom', cards: '1, 2, 3' });
    // Without cards that make a deck there is no custom deck.
    assert.deepEqual(roomSetupFromQuery('?deck=custom'), {});
    assert.deepEqual(roomSetupFromQuery('?deck=custom&cards=5'), {});
    // Another deck wins over stray cards.
    assert.deepEqual(roomSetupFromQuery('?deck=scrum&cards=1,2,3'), { deck: 'scrum' });
  });

  test('what it gets wrong is left out, and text is cleaned like typed text', () => {
    assert.deepEqual(roomSetupFromQuery('?deck=poker&name=%E2%80%8B'), {});
    const long = roomSetupFromQuery(`?name=${'x'.repeat(200)}`);
    assert.equal(long.name?.length, 40);
    assert.equal(roomSetupFromQuery('?name=A%E2%80%AEB%0AC').name, 'AB C');
    assert.deepEqual(roomSetupFromQuery('?deck=__proto__&name[]=x'), {});
  });
});
