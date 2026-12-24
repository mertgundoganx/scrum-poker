import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { nameSkeleton } from '@/lib/confusables';

describe('nameSkeleton', () => {
  test('case, accents and spacing do not make a different name', () => {
    const skeleton = nameSkeleton('Aleyna');
    for (const name of ['aleyna', 'ALEYNA', 'Aléyna', '  Aleyna ', 'Ａｌｅｙｎａ']) {
      assert.equal(nameSkeleton(name), skeleton, name);
    }
    assert.equal(nameSkeleton('Ali   Veli'), nameSkeleton('ali veli'));
  });

  test('look-alike Cyrillic and Greek letters read as the Latin ones', () => {
    assert.equal(nameSkeleton('\u0410leyna'), nameSkeleton('Aleyna')); // Cyrillic А
    assert.equal(nameSkeleton('B\u043Eb'), nameSkeleton('Bob'));      // Cyrillic о
    assert.equal(nameSkeleton('\u039C\u0391\u03A1\u0399\u0391'), nameSkeleton('MAPIA')); // Greek ΜΑΡΙΑ
  });

  test('0, 1 and | pass for o and l', () => {
    assert.equal(nameSkeleton('B0b'), nameSkeleton('Bob'));
    assert.equal(nameSkeleton('A1ex'), nameSkeleton('Alex'));
    assert.equal(nameSkeleton('A|ex'), nameSkeleton('Alex'));
  });

  test('Turkish dotted and dotless i are an i everywhere', () => {
    assert.equal(nameSkeleton('İpek'), nameSkeleton('ipek'));
    assert.equal(nameSkeleton('Işık'), nameSkeleton('isik'));
  });

  test('invisible characters do not make a different name', () => {
    assert.equal(nameSkeleton('Al\u200Dice'), nameSkeleton('Alice'));
    assert.equal(nameSkeleton('Alice\uFEFF'), nameSkeleton('Alice'));
  });

  test('capital I stays an i: Ali and All are different people', () => {
    assert.notEqual(nameSkeleton('Ali'), nameSkeleton('All'));
  });

  test('different names stay different', () => {
    assert.notEqual(nameSkeleton('Ayla'), nameSkeleton('Aylin'));
    assert.notEqual(nameSkeleton('王伟'), nameSkeleton('王芳'));
  });

  test('Indic vowel signs are the word, not decoration', () => {
    assert.notEqual(nameSkeleton('\u0915\u093F'), nameSkeleton('\u0915\u0940')); // कि and की
  });
});
