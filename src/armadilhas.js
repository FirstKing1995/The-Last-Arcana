// Armadilhas reutilizáveis (Atualização: Quedas e Armadilhas). Cada uma tem um ciclo visível:
// aviso (olhos e boca acendem, brasas, som de carga) → disparo (só aí causa dano) → intervalo seguro.
// Detecção, dano e efeitos ficam separados; tudo ajustável por armadilha no mapa (level.trap).
import { overlap } from './physics.js';
import { sfx } from './audio.js';
import { r2 } from './hd.js';

// Estátua que cospe fogo numa direção. Ajustes: aviso, disparo, intervalo, alcance, altura da boca, dano, fase.
export class EstatuaFogo {
  constructor(o) { Object.assign(this, { aviso: 0.9, disparo: 1.1, intervalo: 1.8, alcance: 86, boca: 34, alto: 12, dmg: 110, fase: 0 }, o); this.reset(); }
  reset() { this.t = -this.fase; this.acertou = false; }
  get ciclo() { return this.aviso + this.disparo + this.intervalo; }
  estado() { const t = ((this.t % this.ciclo) + this.ciclo) % this.ciclo; return t < this.intervalo ? ['calma', t] : t < this.intervalo + this.aviso ? ['aviso', t - this.intervalo] : ['fogo', t - this.intervalo - this.aviso]; }
  zona() { const y = this.y - this.boca - this.alto / 2; return this.dir > 0 ? { x: this.x + 8, y, w: this.alcance, h: this.alto } : { x: this.x - 8 - this.alcance, y, w: this.alcance, h: this.alto }; }
  update(dt, w) {
    const antes = this.estado()[0]; this.t += dt; const [e, t] = this.estado(), p = w.player;
    const perto = Math.abs(p.cx() - this.x) < 260 && Math.abs(p.cy() - this.y) < 160;
    if (e === 'aviso' && antes !== 'aviso' && perto) sfx.charge();
    if (e === 'fogo' && antes !== 'fogo') { this.acertou = false; if (perto) sfx.fire(); }
    if (e === 'aviso' && perto && Math.random() < 0.5) w.fx.parts.push({ x: this.x + this.dir * 7, y: this.y - this.boca, vx: this.dir * (10 + Math.random() * 20), vy: -10 - Math.random() * 20, life: 0.4, max: 0.4, color: '#ffb060', grav: 0, size: 1, glow: 1 });
    if (e === 'fogo') {
      const z = this.zona(), k = Math.min(1, t / 0.15);
      if (perto) for (let i = 0; i < 3; i++) { const d = Math.random() * this.alcance * k; w.fx.parts.push({ x: this.x + this.dir * (8 + d), y: this.y - this.boca + (Math.random() - 0.5) * this.alto * (0.4 + d / this.alcance), vx: this.dir * (120 + Math.random() * 80), vy: -20 - Math.random() * 30, life: 0.25 + Math.random() * 0.2, max: 0.45, color: Math.random() < 0.4 ? '#fff0c0' : Math.random() < 0.5 ? '#ff9a40' : '#e0502a', grav: -30, size: Math.random() < 0.5 ? 2 : 1, glow: 1 }); }
      // um acerto por jato: quem fica dentro não leva dano repetido
      if (!this.acertou && k > 0.6 && t < this.disparo - 0.1 && overlap(z, p.box())) { const r = p.takeHit(this.dmg, null, { parryable: false, dir: this.dir }); if (r !== 'dodged' && r !== 'none') this.acertou = true; }
    }
  }
  luz() { const [e, t] = this.estado(); return e === 'fogo' ? 0.85 : e === 'aviso' ? 0.25 + 0.4 * (t / this.aviso) : 0; }
  draw(ctx, cam, time) {
    const [e, t] = this.estado(), x = this.x - cam.x + this.dir * 7, y = this.y - cam.y - this.boca;
    if (e === 'aviso') { const k = t / this.aviso; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 + 0.5 * k * (Math.sin(time * 30) > 0 ? 1 : 0.6); ctx.fillStyle = '#ff7a30'; ctx.fillRect(r2(x) - 1.5, r2(y) - 1, 3, 2); ctx.fillRect(r2(x - this.dir * 4) - 1, r2(y - 6), 2, 1); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (e === 'fogo') {
      const k = Math.min(1, t / 0.15) * Math.min(1, (this.disparo - t) / 0.15), L = this.alcance * k;
      ctx.globalCompositeOperation = 'lighter';
      for (const [c, m, a] of [['#c03a18', 1, 0.5], ['#ff8a3a', 0.65, 0.7], ['#fff0c0', 0.3, 0.9]]) {
        ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 2 * m);
        for (let i = 0; i <= 8; i++) { const q = i / 8, hh = (2 + this.alto * 0.5 * q) * m * (0.85 + 0.25 * Math.sin(time * 40 + i * 1.7)); ctx.lineTo(x + this.dir * L * q, y - hh); }
        for (let i = 8; i >= 0; i--) { const q = i / 8, hh = (2 + this.alto * 0.5 * q) * m * (0.85 + 0.25 * Math.sin(time * 37 + i * 2.3)); ctx.lineTo(x + this.dir * L * q, y + hh); }
        ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }
}

export function criaArmadilhas(level) {
  return (level.traps || []).map((t) => (t.tipo === 'fogo' ? new EstatuaFogo(t) : null)).filter(Boolean);
}
