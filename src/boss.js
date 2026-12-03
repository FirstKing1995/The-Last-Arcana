import { Mob } from './enemies.js';
import { TILE, overlap } from './physics.js';
import { BOSS, FORCA } from './data.js';
import { sfx } from './audio.js';
import { r2 } from './hd.js';
const D = (n) => Math.round(n * FORCA.boss);

// Asmog — O Louco (forma de 02/12, desenho do Pedro): espectro que levita, sino no lugar da cabeça, muitos braços
// e correntes. Cada golpe tem preparação (aviso), execução (dano só no trecho certo), recuperação (fica baixo e
// alcançável) e retorno à levitação. Fase 2 (metade da vida): grito estridente que fere e atordoa.
// Amarelo = dá para aparar; vermelho = só evitar (rolar, pular ou se afastar).

// ---------- perigos do chefe ----------
// Onda de som que se abre a partir do sino. Atinge quem estiver no chão quando a frente passa.
class OndaSom {
  constructor(x, y, o) { Object.assign(this, { x, y, r: 6, vel: 210, max: 190, dmg: 60, atordoa: 1, cor: '#ffcf8a', hit: false, t: 0 }, o); }
  update(dt, w) {
    this.t += dt; this.r += this.vel * dt; if (this.r > this.max) { this.dead = true; return; }
    const p = w.player, d = Math.hypot(p.cx() - this.x, (p.y + p.h - 4) - this.y);
    if (!this.hit && Math.abs(d - this.r) < 9) {
      this.hit = true;
      if (p.onGround && !p.isInvulnerable() && !p.dead) { const r = p.takeHit(this.dmg, null, { parryable: false, dir: Math.sign(p.cx() - this.x) || 1, knock: 0.3 }); if (r === 'hit') p.atordoa(this.atordoa); }
    }
  }
  draw(ctx, cam) {
    const x = this.x - cam.x, y = this.y - cam.y, k = 1 - this.r / this.max;
    ctx.globalCompositeOperation = 'lighter';
    for (const [a, l] of [[0.55, 2.2], [0.25, 5]]) { ctx.globalAlpha = a * k; ctx.strokeStyle = this.cor; ctx.lineWidth = l; ctx.beginPath(); ctx.ellipse(x, y, this.r, this.r * 0.62, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); }
    ctx.globalAlpha = 0.6 * k; ctx.fillStyle = this.cor; ctx.fillRect(r2(x - this.r), r2(y - 1), 3, 2); ctx.fillRect(r2(x + this.r - 3), r2(y - 1), 3, 2);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
}
// Corrente que despenca do alto numa coluna marcada no chão
class Corrente {
  constructor(x, chao, o) { Object.assign(this, { x, chao, aviso: 0.8, t: 0, dmg: 120, hit: false }, o); }
  update(dt, w) {
    this.t += dt;
    if (this.t >= this.aviso && !this.bateu) { this.bateu = true; sfx.chain(); w.shake = Math.max(w.shake, 3); w.fx.dust(this.x, this.chao, 0, 6); }
    if (this.bateu && this.t < this.aviso + 0.18 && !this.hit) {
      const p = w.player;
      if (overlap({ x: this.x - 7, y: this.chao - 200, w: 14, h: 200 }, p.box())) { this.hit = true; p.takeHit(this.dmg, null, { parryable: false, dir: Math.sign(p.cx() - this.x) || 1 }); }
    }
    if (this.t > this.aviso + 0.6) this.dead = true;
  }
  draw(ctx, cam) {
    const x = r2(this.x - cam.x), g = this.chao - cam.y;
    if (this.t < this.aviso) {
      const k = this.t / this.aviso, pisca = Math.sin(this.t * 34) > 0;
      ctx.globalAlpha = 0.18 + 0.3 * k; ctx.fillStyle = '#c0302a'; ctx.fillRect(x - 6, 0, 12, g);
      ctx.globalAlpha = pisca ? 0.9 : 0.5; ctx.fillStyle = '#ff5a44'; ctx.fillRect(x - 8 * k - 2, g - 1, 16 * k + 4, 2);
      ctx.globalAlpha = 1; return;
    }
    const q = Math.min(1, (this.t - this.aviso) / 0.1), top = g - 220 * q - (this.t > this.aviso + 0.3 ? 0 : 0);
    ctx.globalAlpha = Math.max(0, 1 - (this.t - this.aviso - 0.3) * 3);
    for (let y = g - 230; y < g; y += 5) { if (y < top - 230 + 230 * q - 230) continue; ctx.fillStyle = '#0b0a0d'; ctx.fillRect(x - 3, y, 6, 6); ctx.fillStyle = (y / 5) % 2 ? '#8b633f' : '#5a4030'; ctx.fillRect(x - 2, y + 0.5, 4, 4); }
    ctx.globalAlpha = 1;
  }
}
// Mão errante: persegue com curva limitada, some sozinha. Um golpe do Errante a desfaz.
class Mao {
  constructor(x, y, ang, o) { Object.assign(this, { x, y, ang, vel: 92, giro: 2.1, vida: 3.4, dmg: 90, t: 0 }, o); }
  update(dt, w) {
    this.t += dt; const p = w.player;
    if (this.t > this.vida) { this.dead = true; w.fx.burst(this.x, this.y, 8, '#8a7a66', 40, 0.5, 0, 1); return; }
    if (this.t > 0.35) { const alvo = Math.atan2(p.cy() - this.y, p.cx() - this.x); let d = alvo - this.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; this.ang += Math.max(-this.giro * dt, Math.min(this.giro * dt, d)); }
    const v = this.t < 0.35 ? 30 : this.vel; this.x += Math.cos(this.ang) * v * dt; this.y += Math.sin(this.ang) * v * dt;
    if (Math.random() < 0.4) w.fx.parts.push({ x: this.x, y: this.y, vx: 0, vy: -8, life: 0.4, max: 0.4, color: '#6a5f55', grav: 0, size: 1 });
    if (overlap({ x: this.x - 5, y: this.y - 5, w: 10, h: 10 }, p.box())) { const r = p.takeHit(this.dmg, null, { parryable: true, dir: Math.sign(Math.cos(this.ang)) || 1 }); if (r !== 'dodged' && r !== 'none') { this.dead = true; w.fx.burst(this.x, this.y, 10, '#8a7a66', 60, 0.5, 0, 1); } }
    // desfeita por um golpe
    if (p.sw && w.time - p.sw.t < 0.12 && Math.abs(this.x - (p.cx() + p.facing * 18)) < 26 && Math.abs(this.y - p.cy()) < 22) { this.dead = true; sfx.hit(); w.fx.burst(this.x, this.y, 12, '#c9b99e', 70, 0.5, 0, 1); }
  }
  draw(ctx, cam) {
    const x = this.x - cam.x, y = this.y - cam.y, c = Math.cos(this.ang), s = Math.sin(this.ang), f = Math.min(1, this.t / 0.3, (this.vida - this.t) * 3);
    ctx.save(); ctx.translate(r2(x), r2(y)); ctx.rotate(this.ang); ctx.globalAlpha = 0.9 * f;
    ctx.fillStyle = '#0b0a0d'; ctx.fillRect(-14, -2.5, 12, 5); ctx.fillRect(-3, -4.5, 7, 9);
    ctx.fillStyle = '#b9a98e'; ctx.fillRect(-13, -1.5, 11, 3); ctx.fillRect(-2, -3.5, 5, 7);
    for (let i = 0; i < 4; i++) { const yy = -3.5 + i * 2.2, l = 4 + Math.sin(this.t * 14 + i) * 1.2; ctx.fillStyle = '#0b0a0d'; ctx.fillRect(3, yy - 0.5, l + 1, 2); ctx.fillStyle = '#d8d0bd'; ctx.fillRect(3, yy, l, 1); }
    ctx.restore(); ctx.globalAlpha = 1; void c; void s;
  }
}

export class Asgmor extends Mob {
  constructor(world, x, y) {
    super(world, 'cinzeiro', x, y);
    this.def = { name: BOSS.name, hp: BOSS.hp, posture: BOSS.posture, speed: 90 };
    this.w = 34; this.h = 64;
    this.isBoss = true;
    this.bloodColor = '#c9b99e';
    this.reset();
  }
  reset() {
    this.w = 34; this.h = 64;
    super.reset();
    this.state = 'dormant'; this.phase = 1; this.history = []; this.alt = 0; this.perto = 0; this.golpes = 0; this.facing = -1;
  }
  alive() { return !this.dead && this.state !== 'dormant'; }
  flinches() { return false; }
  armored() { return true; }
  edgeAhead() { return false; }

  chao() { return this.world.level.arena.floor * TILE; }
  activate() { if (this.state === 'dormant') { this.set('intro'); sfx.crackedBell(); } }

  die() {
    this.dead = true; this.deathT = 0; this.state = 'dead';
    this.world.fx.clearHazards();
    sfx.roar();
    this.world.onBossDefeated();
  }

  takeDamage(dmg, posture, dir, info) {
    if (this.state === 'dormant' || this.state === 'intro' || this.state === 'phaseShift' || this.state === 'retreat') return 'none';
    const r = super.takeDamage(dmg, posture, dir, info);
    // apanhou demais no chão: escapa pelo ar ou gira para afastar
    if (!this.dead && (this.state === 'recover' || this.state === 'float') && this.hits >= (this.phase === 2 ? 3 : 4)) { this.hits = 0; this.set(Math.random() < 0.5 ? 'spinWind' : 'retreat'); }
    if (!this.dead && this.phase === 1 && this.hp <= this.def.hp / 2) {
      this.phase = 2; this.set('phaseShift'); this.vx = 0; sfx.roar();
      this.world.banner = { text: 'O sino grita', sub: 'Asgmor entra em fúria', t: 0, dur: 2.2, small: true };
    }
    return r;
  }

  onParried() {
    this.posture += 140; this.postureCd = 2.5;
    if (this.posture >= this.def.posture) this.set('broken');
    else { this.set('recoil'); this.vx = -this.facing * 60; }
  }

  update(dt) {
    if (this.dead) { this.deathT += dt; this.alt = Math.max(0, this.alt - dt * 40); this.y = this.chao() - this.h - this.alt; return; }
    if (this.state === 'dormant') { this.y = this.chao() - this.h; return; }
    if (this.segura) this.prende(dt);
    if (this.common(dt)) this.think(dt);
    if (this.state === 'broken' && this.t > 3.0) { this.set('recover'); this.posture = 0; }
    this.physics(dt);
  }

  // levita: altura alvo conforme o estado; baixa nos golpes e na recuperação (é quando dá para bater)
  physics(dt) {
    const s = this.state, baixo = /^(claw|grab|recover|broken|recoil|toll|spin|hold|throw)/.test(s), alto = s === 'retreat' ? 84 : baixo ? 2 : 26;
    this.alt += (alto - this.alt) * Math.min(1, dt * (s === 'retreat' ? 3 : 6));
    this.y = this.chao() - this.h - this.alt - (baixo ? 0 : Math.sin(this.world.time * 2.4) * 3);
    this.x += this.vx * dt;
    const a = this.world.level.arena;
    this.hitWall = false;
    if (this.x < a.x0 + 6) { this.x = a.x0 + 6; this.vx = 0; this.hitWall = true; }
    if (this.x + this.w > a.x1 - 6) { this.x = a.x1 - 6 - this.w; this.vx = 0; this.hitWall = true; }
    this.onGround = this.alt < 4;
  }

  pick() {
    const d = this.dist, p = this.world.player, ph = this.phase, opts = [];
    if (FORCA.castiga && p.action === 'heal' && p.t < 0.45) return this.anota(d < 120 ? 'grab' : 'chains');
    if (this.perto > 2.6) { this.perto = 0; return this.anota('retreat'); }
    if (d < 70) opts.push(['claw', 5], ['grab', 3], ['toll', 3], ['spin', 2]);
    else if (d < 170) opts.push(['spin', 4], ['glide', 3], ['grab', 2], ['toll', 2], ['chains', 3]);
    else opts.push(['glide', 4], ['chains', 4], ['hands', 3]);
    if (ph === 2) opts.push(['shriek', d < 170 ? 4 : 2], ['hands', 2]);
    const last2 = this.history.slice(-2), ok = opts.filter(([n]) => !(last2[0] === n && last2[1] === n));
    let r = Math.random() * ok.reduce((s, o) => s + o[1], 0);
    for (const [n, wgt] of ok) if ((r -= wgt) <= 0) return this.anota(n);
    return this.anota('glide');
  }
  anota(n) { this.history.push(n); if (this.history.length > 6) this.history.shift(); return n; }

  // segura o Errante nas mãos e o arremessa para o lado mais longe da arena
  prende(dt) {
    const p = this.world.player;
    if (p.action !== 'grabbed') { this.segura = false; return; }
    p.x = this.cx() + this.facing * 22 - p.w / 2 + Math.sin(this.world.time * 40) * 1.5; p.y = this.y + 4; p.vx = p.vy = 0;
  }

  think(dt) {
    const w = this.world, p = w.player, s = this.state, ph = this.phase, rap = ph === 2 ? 0.78 : 1;
    if (p.dead) { this.vx *= 0.8; return; }
    if (this.dist < 60) this.perto += dt; else this.perto = Math.max(0, this.perto - dt * 2);
    const vira = () => { this.facing = Math.sign(this.dx) || this.facing; };
    switch (s) {
      case 'intro':
        this.vx = 0;
        if (this.t > 1.8) { this.set('float'); w.bossFight = true; }
        break;
      case 'float':
      case 'recover': {
        vira();
        // mantém uma distância média, deslizando
        const alvo = s === 'recover' ? 0 : this.dist > 110 ? 1 : this.dist < 60 ? -0.6 : 0;
        this.vx += (alvo * this.facing * (ph === 2 ? 110 : 85) - this.vx) * Math.min(1, dt * 3);
        if (this.t > (s === 'recover' ? (ph === 2 ? 0.55 : 0.8) : 0.45 + Math.random() * 0.02)) {
          const n = this.pick(); this.golpes++;
          this.set({ claw: 'clawWind', grab: 'grabWind', toll: 'tollWind', spin: 'spinWind', glide: 'glide', chains: 'chainWind', hands: 'handWind', shriek: 'shriekWind', retreat: 'retreat' }[n]);
          this.garras = ph === 2 ? 4 : 3;
        }
        break;
      }
      case 'glide': {
        // desliza rente ao Errante e emenda num golpe de perto
        vira(); this.vx = this.facing * (ph === 2 ? 330 : 270);
        if (Math.random() < 0.6) w.fx.parts.push({ x: this.cx() - this.facing * 14, y: this.y + this.h - Math.random() * 20, vx: -this.facing * 40, vy: -6, life: 0.5, max: 0.5, color: '#3a3238', grav: 0, size: 2 });
        if (this.dist < 52 || this.t > 1.1 || this.hitWall) { this.vx *= 0.3; this.set(Math.random() < 0.55 ? 'clawWind' : 'grabWind'); this.garras = ph === 2 ? 4 : 3; }
        break;
      }
      case 'clawWind':
        this.vx *= 0.85; vira();
        if (this.t > (this.garras === (ph === 2 ? 4 : 3) ? 0.42 : 0.2) * rap) { this.set('claw'); this.vx = this.facing * 160; sfx.swing(); }
        break;
      case 'claw':
        // Garras do Desespero: sequência curta, cada uma aparável
        this.vx *= 0.88;
        if (this.t > 0.03 && this.t < 0.15) this.melee({ x: this.facing > 0 ? this.x + this.w - 8 : this.x - 40, y: this.y + 16, w: 48, h: this.h - 16 }, D(110), { parryable: true, knock: 0.8 });
        if (this.t > 0.22) { this.garras--; if (this.garras > 0) this.set('clawWind'); else { this.set('recover'); this.t = -0.15; } }
        break;
      case 'spinWind':
        this.vx *= 0.8; vira();
        if (Math.random() < 0.5) w.fx.charge(this.cx(), this.cy(), '#d8d0bd');
        if (this.t > 0.62 * rap) { this.set('spin'); sfx.chain(); this.hitDone = false; this.tick = 0; }
        break;
      case 'spin': {
        // Giro dos Mil Braços: vários acertos curtos; não dá para aparar, role por dentro ou pule por cima
        vira(); this.vx += (this.facing * (ph === 2 ? 210 : 165) - this.vx) * Math.min(1, dt * 4);
        this.tick -= dt; if (this.tick <= 0) { this.tick = 0.24; this.hitDone = false; sfx.swing(); }
        this.melee({ x: this.x - 16, y: this.y + 10, w: this.w + 32, h: this.h - 10 }, D(70), { parryable: false, knock: 0.6 });
        if (this.t > (ph === 2 ? 1.7 : 1.35) || this.hitWall) { this.set('recover'); this.t = -0.3; this.vx *= 0.3; }
        break;
      }
      case 'grabWind':
        // preparação longa e bem marcada: braços para trás, brilho
        this.vx *= 0.8; vira();
        if (Math.random() < 0.7) w.fx.charge(this.cx() - this.facing * 10, this.cy(), '#ff6a4a');
        if (this.t > 0.72 * rap) { this.set('grab'); this.vx = this.facing * 380; sfx.roar(); }
        break;
      case 'grab': {
        this.vx *= Math.pow(0.08, dt);
        const box = { x: this.facing > 0 ? this.x + this.w - 10 : this.x - 30, y: this.y + 12, w: 40, h: this.h - 12 };
        if (!this.hitDone && this.t < 0.32 && overlap(box, p.box()) && !p.dead) {
          this.hitDone = true;
          if (p.isInvulnerable()) { p.takeHit(1, this, { parryable: false }); } else { p.agarra(); this.segura = true; this.set('hold'); this.vx = 0; sfx.chain(); w.shake = 5; break; }
        }
        if (this.t > 0.42) { this.set('recover'); this.t = -0.45; } // errou: fica exposto
        break;
      }
      case 'hold':
        this.vx = 0;
        if (this.t > 0.75) {
          // arremessa para o lado mais distante da arena
          const a = w.level.arena, dir = (this.cx() - a.x0) > (a.x1 - this.cx()) ? -1 : 1;
          this.facing = dir; this.segura = false; this.set('throw');
          p.arremessa(dir * 560, -320, D(240)); sfx.heavy(); w.shake = 6;
        }
        break;
      case 'throw':
        this.vx = 0;
        if (this.t > 0.5) { this.set('recover'); this.t = -0.2; }
        break;
      case 'tollWind':
        // Badalada Atordoante: o sino acende e treme
        this.vx *= 0.8; vira();
        if (Math.random() < 0.6) w.fx.parts.push({ x: this.cx() + (Math.random() - 0.5) * 16, y: this.y + 6, vx: (Math.random() - 0.5) * 30, vy: -20, life: 0.4, max: 0.4, color: '#ffb060', grav: 0, size: 1, glow: 1 });
        if (this.t > 0.85 * rap) {
          this.set('toll'); sfx.crackedBell(); sfx.bell(110, 0.16); w.shake = Math.max(w.shake, 5); w.flashScreen = 0.06;
          w.fx.add(new OndaSom(this.cx(), this.chao(), { dmg: D(60), atordoa: 1.1, max: 170 }));
        }
        break;
      case 'toll':
        this.vx = 0;
        if (this.t > 0.7) { this.set('recover'); this.t = -0.1; }
        break;
      case 'chainWind':
        // Correntes Profanas: colunas marcadas no chão antes de cair
        this.vx *= 0.85; vira();
        if (this.t > 0.5 * rap && !this.lancou) {
          this.lancou = true; sfx.chain();
          const n = ph === 2 ? 5 : 3, a = w.level.arena;
          for (let i = 0; i < n; i++) { const x = Math.max(a.x0 + 12, Math.min(a.x1 - 12, p.cx() + (i - (n - 1) / 2) * 52 + (Math.random() - 0.5) * 10)); w.fx.add(new Corrente(x, this.chao(), { aviso: 0.75 + i * 0.12, dmg: D(120) })); }
        }
        if (this.t > 1.1) { this.lancou = false; this.set('recover'); this.t = 0.1; }
        break;
      case 'handWind':
        this.vx *= 0.85; vira();
        if (this.t > 0.6 * rap && !this.lancou) {
          this.lancou = true; sfx.roar();
          const n = Math.min(ph === 2 ? 3 : 2, 4 - w.fx.objs.filter((o) => o instanceof Mao).length);
          for (let i = 0; i < n; i++) w.fx.add(new Mao(this.cx() + (i - 0.5) * 20, this.y + 20 + i * 8, -Math.PI / 2 + (i - (n - 1) / 2) * 0.9, { dmg: D(90), vel: ph === 2 ? 108 : 92 }));
        }
        if (this.t > 1.0) { this.lancou = false; this.set('recover'); this.t = 0.15; }
        break;
      case 'retreat': {
        // recuo aéreo: sobe e cruza para longe do Errante
        const a = w.level.arena, lado = p.cx() < (a.x0 + a.x1) / 2 ? 1 : -1, alvo = lado > 0 ? a.x1 - 70 : a.x0 + 70;
        this.vx = Math.sign(alvo - this.cx()) * Math.min(300, Math.abs(alvo - this.cx()) * 3);
        this.facing = Math.sign(this.dx) || this.facing;
        if (Math.abs(alvo - this.cx()) < 12 || this.t > 1.8) { this.vx = 0; this.set(Math.random() < 0.5 ? 'chainWind' : 'handWind'); }
        break;
      }
      case 'shriekWind':
        // Grito Estridente (fase 2)
        this.vx *= 0.8; vira();
        if (Math.random() < 0.8) w.fx.parts.push({ x: this.cx() + (Math.random() - 0.5) * 30, y: this.y + Math.random() * 30, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, life: 0.3, max: 0.3, color: '#fff0d0', grav: 0, size: 1, glow: 1 });
        if (this.t > 0.7) { this.set('shriek'); this.ondas = 3; this.t = 0.3; }
        break;
      case 'shriek':
        this.vx = 0;
        if (this.t > 0.38 && this.ondas > 0) {
          this.ondas--; this.t = 0; sfx.bell(330 + this.ondas * 60, 0.12); w.shake = Math.max(w.shake, 4); w.flashScreen = 0.05;
          w.fx.add(new OndaSom(this.cx(), this.chao(), { dmg: D(80), atordoa: 0.7, vel: 250, max: 260, cor: '#ffffff' }));
        }
        if (this.ondas === 0 && this.t > 0.6) { this.set('recover'); this.t = -0.2; }
        break;
      case 'phaseShift':
        this.vx = 0;
        if (this.t > 0.6 && !this.shifted) {
          this.shifted = true; sfx.crackedBell(); w.shake = 7; w.flashScreen = 0.08;
          w.fx.add(new OndaSom(this.cx(), this.chao(), { dmg: D(70), atordoa: 0.9, vel: 240, max: 280, cor: '#ffffff' }));
        }
        if (this.t > 1.6) { this.shifted = false; this.set('float'); }
        break;
      default:
        this.set('float');
    }
  }

  // Estado de alerta usado pelos desenhos (amarelo = aparável, vermelho = não aparável)
  telegraph() {
    if (this.state === 'clawWind') return 'parry';
    if (/^(spinWind|grabWind|tollWind|chainWind|handWind|shriekWind)$/.test(this.state)) return 'danger';
    return null;
  }
}
