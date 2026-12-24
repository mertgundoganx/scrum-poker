import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { logTagger } from '@/lib/logTag';

describe('logTagger', () => {
  const tag = logTagger('unit-test-room-secret-0123456789abcdef');

  test('the same value gets the same tag, and the tag does not show the value', () => {
    assert.equal(tag('ABCD2345'), tag('ABCD2345'));
    assert.notEqual(tag('ABCD2345'), tag('ABCD2346'));
    assert.match(String(tag('ABCD2345')), /^[\w-]{10}$/);
    assert.equal(String(tag('ABCD2345')).includes('ABCD'), false);
  });

  test('another secret gives other tags; without one they hold for the process', () => {
    assert.notEqual(tag('ABCD2345'), logTagger('another-room-secret-0123456789abcdef')('ABCD2345'));
    const keyless = logTagger('');
    assert.equal(keyless('ABCD2345'), keyless('ABCD2345'));
    assert.notEqual(keyless('ABCD2345'), logTagger('')('ABCD2345'));
  });

  test('what is not a code or an id passes through', () => {
    assert.equal(tag(undefined), undefined);
    assert.equal(tag(''), '');
    assert.equal(tag(7), 7);
  });
});
