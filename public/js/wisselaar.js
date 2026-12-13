// --- Rustig wisselen: een nieuw schilderij moet zijn plaats verdienen ------------------------

export const HALFWAARDE = 500;
export const VOORSPRONG = 0.04;
export const WACHTTIJD = 1200;
export const MINSTENS = 2500;

export class Wisselaar {
  constructor({ halfwaarde = HALFWAARDE, voorsprong = VOORSPRONG, wachttijd = WACHTTIJD, minstens = MINSTENS } = {}) {
    Object.assign(this, { halfwaarde, voorsprong, wachttijd, minstens });
    this.reset();
  }

  reset() {
    this.gemiddelde = new Map();
    this.huidig = null;
    this.sinds = 0;
    this.uitdager = null;
    this.uitdagerSinds = 0;
    this.vorige = null;
  }

  kies(uitslag, nu) {
    if (!uitslag.length) return null;
    const dt = this.vorige === null ? 0 : Math.min(1000, Math.max(0, nu - this.vorige));
    this.vorige = nu;
    const mee = 1 - 0.5 ** (dt / this.halfwaarde);
    for (const u of uitslag) {
      const id = u.schilderij.id;
      const oud = this.gemiddelde.get(id) ?? u.score;
      this.gemiddelde.set(id, oud + (u.score - oud) * mee);
    }
    const gem = (u) => this.gemiddelde.get(u.schilderij.id);
    const opVolgorde = [...uitslag].sort((a, b) => gem(b) - gem(a));
    const beste = opVolgorde[0];
    const nogDaar = uitslag.find((u) => u.schilderij.id === this.huidig);

    if (!nogDaar) {
      this.zet(beste.schilderij.id, nu);
    } else if (beste !== nogDaar && gem(beste) > gem(nogDaar) + this.voorsprong) {
      if (this.uitdager !== beste.schilderij.id) {
        this.uitdager = beste.schilderij.id;
        this.uitdagerSinds = nu;
      }
      if (nu - this.uitdagerSinds >= this.wachttijd && nu - this.sinds >= this.minstens) this.zet(beste.schilderij.id, nu);
    } else {
      this.uitdager = null;
    }

    const gekozen = uitslag.find((u) => u.schilderij.id === this.huidig);
    return { ...gekozen, ook: opVolgorde.filter((u) => u !== gekozen).slice(0, 4) };
  }

  zet(id, nu) {
    this.huidig = id;
    this.sinds = nu;
    this.uitdager = null;
  }
}
