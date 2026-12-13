import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Wisselaar } from '../public/js/wisselaar.js';

const uitslag = (scores) => Object.entries(scores).map(([id, score]) => ({ schilderij: { id }, score }));

function speel(w, scores, van, tot, stap = 33) {
  let laatste;
  for (let t = van; t <= tot; t += stap) laatste = w.kies(uitslag(scores), t);
  return laatste;
}

test('het eerste beste schilderij verschijnt meteen', () => {
  const w = new Wisselaar();
  const keuze = w.kies(uitslag({ A: 0.6, B: 0.8 }), 0);
  assert.equal(keuze.schilderij.id, 'B');
  assert.deepEqual(keuze.ook.map((u) => u.schilderij.id), ['A']);
});

test('een kort moment beter is niet genoeg om te wisselen', () => {
  const w = new Wisselaar();
  speel(w, { A: 0.8, B: 0.6 }, 0, 3000);
  const keuze = speel(w, { A: 0.6, B: 0.9 }, 3033, 3600);
  assert.equal(keuze.schilderij.id, 'A');
});

test('een schilderij dat lang genoeg duidelijk beter is, neemt over', () => {
  const w = new Wisselaar();
  speel(w, { A: 0.8, B: 0.6 }, 0, 3000);
  const keuze = speel(w, { A: 0.6, B: 0.9 }, 3033, 5000);
  assert.equal(keuze.schilderij.id, 'B');
});

test('een nieuw schilderij blijft minstens even staan', () => {
  const w = new Wisselaar();
  speel(w, { A: 0.8, B: 0.6 }, 0, 200);
  const keuze = speel(w, { A: 0.6, B: 0.9 }, 233, 2000);
  assert.equal(keuze.schilderij.id, 'A', 'na 2 seconden nog niet');
  assert.equal(speel(w, { A: 0.6, B: 0.9 }, 2033, 2800).schilderij.id, 'B');
});

test('net iets beter is niet genoeg', () => {
  const w = new Wisselaar();
  speel(w, { A: 0.80, B: 0.6 }, 0, 3000);
  assert.equal(speel(w, { A: 0.80, B: 0.82 }, 3033, 10000).schilderij.id, 'A');
});

test('het wachten begint opnieuw als de uitdager even terugvalt', () => {
  const w = new Wisselaar();
  speel(w, { A: 0.8, B: 0.6 }, 0, 3000);
  speel(w, { A: 0.6, B: 0.9 }, 3033, 3900);
  speel(w, { A: 0.9, B: 0.5 }, 3933, 4900);
  assert.equal(speel(w, { A: 0.6, B: 0.9 }, 4933, 5800).schilderij.id, 'A');
});

test('het afvlakken hangt niet af van het aantal beelden per seconde', () => {
  const traag = new Wisselaar(), snel = new Wisselaar();
  speel(traag, { A: 0.8, B: 0.6 }, 0, 3000, 300);
  speel(snel, { A: 0.8, B: 0.6 }, 0, 3000, 16);
  speel(traag, { A: 0.6, B: 0.9 }, 3300, 4500, 300);
  speel(snel, { A: 0.6, B: 0.9 }, 3016, 4500, 16);
  assert.ok(Math.abs(traag.gemiddelde.get('B') - snel.gemiddelde.get('B')) < 0.03);
});

test('valt het getoonde schilderij weg, dan komt meteen het beste', () => {
  const w = new Wisselaar();
  speel(w, { A: 0.8, B: 0.6 }, 0, 1000);
  assert.equal(w.kies(uitslag({ B: 0.6, C: 0.7 }), 1033).schilderij.id, 'C');
  assert.equal(w.kies([], 1066), null);
});
