/*
 * 刃鳴 HANARI — CPU の戦士
 * ・相手の動きは「反応時間」ぶん遅れて見える（超反応をしない）
 * ・ガード／弾き／横移動／割り込みは確率と誤差つき。弾きのタイミングもずれる
 * ・武器の間合いを知っていて、得意な距離を保とうとする
 * ・相手のくせ（縦ばかり、ガードばかり、横移動ばかり）を数えて、少しずつ対応する
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const V = () => new T.Vector3();

  HN.AI_LEVELS = [
    { name: '견습', react: 30, rj: 8, guard: 0.22, parry: 0.0, ss: 0.08, punish: 0.2, aggr: 0.36, tech: 0.08, mistake: 0.35, combo: 0.3, adapt: 0, interval: 34, superUse: 0.2 },
    { name: '검사', react: 22, rj: 6, guard: 0.5, parry: 0.04, ss: 0.22, punish: 0.5, aggr: 0.45, tech: 0.35, mistake: 0.18, combo: 0.6, adapt: 0.5, interval: 24, superUse: 0.5 },
    { name: '달인', react: 17, rj: 4, guard: 0.65, parry: 0.14, ss: 0.36, punish: 0.8, aggr: 0.5, tech: 0.6, mistake: 0.08, combo: 0.85, adapt: 1, interval: 20, superUse: 0.8 },
    { name: '종지기', react: 14, rj: 3, guard: 0.7, parry: 0.24, ss: 0.42, punish: 0.9, aggr: 0.55, tech: 0.72, mistake: 0.04, combo: 0.95, adapt: 1, interval: 17, superUse: 0.9 },
  ];

  // 技の間合い・出の速さを、実際に動かして測る（キャラごとに 1 回）
  const PROFILE = {};
  HN.moveProfile = function (def) {
    if (PROFILE[def.id]) return PROFILE[def.id];
    const f = new HN.Fighter(def, 0, {});
    const dummy = new HN.Fighter(def, 1, {});
    f.opp = dummy; dummy.opp = f;
    dummy.reset(V().set(0, 0, 5), Math.PI);
    const out = {};
    const a = V(), b = V();
    for (const id in f.moves) {
      const m = f.moves[id];
      if (!m.hits && !m.throw) continue;
      f.reset(V(), 0);
      f.computePose({});
      f.startMove(id);
      let reach = 0, lo = 9, hi = 0;
      const first = m.hits ? m.hits[0].from : m.throw.from;
      const last = m.hits ? Math.max.apply(null, m.hits.map((h) => h.to)) : m.throw.to;
      for (let t = 0; t <= m.anim.len; t++) {
        f.mt = t; f.computePose({});
        if (m.hits) for (const h of m.hits) {
          if (t < h.from || t > h.to || h.req !== undefined) continue;
          const r = f.strikeSeg(h.limb || 'blade', a, b);
          if (!r) continue;
          reach = Math.max(reach, b.z, a.z);
          lo = Math.min(lo, b.y, a.y); hi = Math.max(hi, b.y, a.y);
        }
      }
      if (m.throw) reach = m.throw.range || 1.0;
      const h0 = m.hits ? m.hits[0] : null;
      out[id] = {
        id, reach: reach + 0.12, startup: first, recovery: m.anim.len - last, len: m.anim.len,
        kind: h0 ? h0.kind : 'throw', dmg: m.hits ? m.hits.reduce((s, h) => s + (h.req === undefined ? h.dmg : 0), 0) : (m.impact ? m.impact.dmg : 0),
        blockAdv: h0 && h0.adv ? h0.adv[0] : -10, track: m.track || 0, w: m.w, low: lo, high: hi,
      };
    }
    PROFILE[def.id] = out;
    return out;
  };

  class AI {
    constructor(f, level, opt) {
      opt = opt || {};
      this.f = f;
      this.lv = Object.assign({}, HN.AI_LEVELS[HN.clamp(level | 0, 0, 3)], opt.tune || {});
      // 戦士ごとの気性（攻め好き・守り好き・弾き好き・横移動好き）
      const ps = (f.def.ai && f.def.ai.persona) || {};
      this.lv.aggr *= ps.aggr || 1; this.lv.guard = Math.min(0.92, this.lv.guard * (ps.guard || 1));
      this.lv.parry *= ps.parry || 1; this.lv.ss = Math.min(0.8, this.lv.ss * (ps.ss || 1));
      this.rng = HN.RNG(opt.seed || 1234);
      this.prof = HN.moveProfile(f.def);
      this.oprof = null;
      this.style = Object.assign({ range: 1.7, prefer: {}, keepAway: 0 }, f.def.ai || {});
      this.hist = [];
      this.plan = [];
      this.cool = 0;
      this.mode = 'neutral';
      this.habit = { V: 0, H: 0, T: 0, K: 0, X: 0, throw: 0, guardF: 0, side: 0, frames: 1 };
      this.policy = opt.policy || null; // 検証ボット用
      this.frame = 0;
      this.lastOppState = null;
      this.prevOppMoveKey = null;
    }

    // 相手の様子（遅れて見える）
    snapshot(o) {
      return { state: o.state, moveId: o.moveId, mt: o.mt, move: o.move, x: o.pos.x, z: o.pos.z, t: o.t, hp: o.hp, y: o.y, serial: o.moveSerial };
    }

    think(b) {
      const f = this.f, o = f.opp;
      this.frame++;
      if (!this.oprof) this.oprof = HN.moveProfile(o.def);
      this.hist.push(this.snapshot(o));
      if (this.hist.length > 60) this.hist.shift();
      const delay = Math.round(this.lv.react + (this.rng() - 0.5) * 2 * this.lv.rj);
      const seen = this.hist[Math.max(0, this.hist.length - 1 - delay)];
      this.track(o);
      const out = Object.assign({}, HN.NOINPUT);
      // 予定の入力
      this.runPlan(out);
      if (b.phase !== 'fight') return out;
      const dist = f.dist();
      // 投げ抜け
      if (f.state === 'thrown') {
        if (this.techTry === undefined) this.techTry = this.rng() < this.lv.tech ? 3 + Math.floor(this.rng() * 10) : -1;
        if (this.techTry > 0 && f.techT === this.techTry) out.pG = 1;
        return out;
      }
      this.techTry = undefined;
      // ダウン中
      if (f.state === 'down') {
        if (f.downT > 18 && this.rng() < 0.08) { if (this.rng() < 0.3) out.lat = this.rng() < 0.5 ? 1 : -1; else out.pK = 1; }
        return out;
      }
      // ガードし終えた直後：相手の技が不利なら、こちらの番として速い技で返す
      if (this.prevState === 'block' && (f.state === 'guard' || f.state === 'free') && this.lastBlockedAdv !== undefined) {
        const adv = -this.lastBlockedAdv; // こちらの有利
        if (adv >= 2 && this.rng() < this.lv.punish * 0.9) {
          const fast = this.fastest(dist, Math.max(12, adv + 8));
          if (fast) { this.plan = this.plan.filter((p) => !p.g); this.mode = 'neutral'; this.press(out, fast); this.cool = 6; this.prevState = f.state; return out; }
          // 届かない距離から突かれた：踏み込んで間合いを詰める
          if (dist > 1.3 && this.rng() < 0.5 + this.lv.adapt * 0.4) { this.plan = this.plan.filter((p) => !p.g); this.mode = 'neutral'; out.fwd = 1; this.dashT = 12; this.prevState = f.state; return out; }
        }
        this.lastBlockedAdv = undefined;
      }
      if (f.state === 'block' && o.move && o.move.hits) this.lastBlockedAdv = (o.move.hits[0].adv || [-6])[0];
      this.prevState = f.state;
      if (!f.actionable() && f.state !== 'move' && f.state !== 'parryOK') return out;

      // --- 防御：相手の攻撃が見えた ---
      const oAtk = seen.state === 'move' && seen.move && (seen.move.hits || seen.move.throw);
      if (oAtk && f.actionable() && this.mode !== 'defend' && seen.serial !== this.handled) {
        this.handled = seen.serial;
        const op = this.oprof[seen.moveId];
        const left = op ? op.startup - seen.mt - delay * 0 : 10;
        const inRange = op ? dist < op.reach + 0.35 : dist < 2.2;
        if (op && inRange && seen.mt < op.startup + 2) this.defend(op, seen, out, dist);
      }
      if (this.mode === 'defend') {
        // 現実の相手が攻撃を終えたら解除
        if (o.state !== 'move' || this.frame > this.defendUntil) { this.mode = 'neutral'; this.plan = this.plan.filter((p) => !p.g); }
        else return this.applyHold(out);
      }
      if (f.state === 'move') {
        // 連携の続き
        if (f.move.next && f.connected && !this.comboTried) {
          this.comboTried = true;
          if (this.rng() < this.lv.combo) for (const k in f.move.next) { out['p' + k] = 1; break; }
        }
        return out;
      }
      this.comboTried = false;
      if (f.state === 'parryOK') {
        // 弾いた：最大の反撃
        this.punish(dist, 34, out, true);
        return out;
      }
      if (this.cool > 0) { this.cool--; this.move(out, dist, b); return this.applyHold(out); }

      // --- 反撃：相手の隙が見えた ---
      const vulnerable = this.vulnerableFrames(seen, o);
      if (vulnerable > 0 && this.rng() < this.lv.punish) {
        if (this.punish(dist, vulnerable, out)) return out;
      }
      // 浮いている相手に追撃
      if (o.state === 'air' && o.y > 0.3 && dist < 2.0 && this.rng() < this.lv.combo * 0.5) {
        const fast = this.fastest(dist, 14);
        if (fast) { this.press(out, fast); this.cool = 6; return out; }
      }
      // 奥義
      if (f.meter >= HN.RULES.meterMax && this.prof.super && dist < this.prof.super.reach + 0.3 && this.rng() < this.lv.superUse * 0.05) {
        out.pS = 1; this.cool = 30; return out;
      }

      // --- 攻めの多い相手：受けと弾きを増やす ---
      const recent = (this.atkTimes || []).filter((t) => this.frame - t < 300).length; // 5 秒あたり
      this.press_ = recent;
      // --- 遠くから突き続ける相手：空振りに踏み込む／突きは横へ ---
      const oprof2 = seen.moveId && this.oprof[seen.moveId];
      if (o.state === 'move' && o.move && o.move.hits && f.state === 'free' && dist > 1.4 && dist < 3.4) {
        const lastAct = Math.max.apply(null, o.move.hits.map((h) => h.to));
        if (o.mt > lastAct && !o.connected && this.rng() < 0.25 + this.lv.adapt * 0.35) { out.fwd = 1; this.dashT = 12; this.dashCount = (this.dashCount || 0) + 1; }
      }
      if (this.press_ >= 4 && dist > 1.5 && dist < 3.0 && f.state === 'free' && this.rng() < this.lv.adapt * (0.02 + this.habitRate('T') * 0.08)) {
        if (this.rng() < 0.5) { out.lat = this.rng() < 0.5 ? 1 : -1; } else { out.fwd = 1; this.dashT = 10; }
      }
      // --- 近すぎる（投げを狙われる）：速い技か飛び退き ---
      if (dist < 1.05 && f.state === 'free' && this.rng() < 0.06 + this.lv.adapt * 0.06 + this.habitRate('throw') * 0.3) {
        const fast = this.fastest(dist, 14);
        if (fast && this.rng() < 0.7) { this.press(out, fast); this.cool = 8; return out; }
        this.backstep = 2;
      }
      // --- 攻める／待つ ---
      if (this.rng() < 1 / this.lv.interval) this.decide(dist, b, out);
      this.move(out, dist, b);
      return this.applyHold(out);
    }

    // 相手のくせを数える
    track(o) {
      const h = this.habit;
      h.frames++;
      if (o.state === 'guard') h.guardF++;
      if (o.state === 'sidestep' && o.t === 1) h.side++;
      if (o.state === 'move' && o.mt <= 1 && o.move) {
        const k = o.move.throw ? 'throw' : (o.move.hits ? o.move.hits[0].kind : null);
        if (k && h[k] !== undefined) h[k]++;
        if (o.moveSerial !== this.lastSerialSeen) { this.lastSerialSeen = o.moveSerial; this.atkTimes = (this.atkTimes || []).concat([this.frame]).slice(-12); }
      }
      // ゆっくり忘れる
      if (h.frames % 600 === 0) for (const k in h) if (k !== 'frames') h[k] *= 0.6;
    }
    habitRate(k) { const h = this.habit; const tot = h.V + h.H + h.T + h.K + h.X + h.throw + 1; return h[k] / tot; }

    defend(op, seen, out, dist) {
      const lv = this.lv, f = this.f;
      const r = this.rng();
      const adapt = lv.adapt;
      const vert = op.kind === 'V' || op.kind === 'T' || op.kind === 'X';
      let ssP = lv.ss * (vert ? 1.4 : 0.3) * (1 + adapt * this.habitRate('V') * 1.5);
      let parryP = lv.parry * (op.startup > 16 ? 1.4 : 0.7) * (1 + lv.adapt * Math.max(0, (this.press_ || 0) - 4) * 0.15);
      let guardP = lv.guard;
      if (op.kind === 'X') { guardP = 0; ssP = Math.max(ssP, 0.45); }
      if (op.kind === 'throw') { guardP = 0; parryP = 0; ssP = 0.2; }
      this.mode = 'defend';
      this.defendUntil = this.frame + op.len + 4;
      const left = Math.max(1, op.startup - seen.mt - (this.lv.react * 0)); // 見えた時点からの残り
      if (r < parryP) {
        // 弾き：当たりそうな瞬間に押す（誤差つき）
        const err = Math.round(this.rng.gauss() * (lv.parry > 0.2 ? 2.2 : 3.2));
        const at = Math.max(0, left - this.lv.react - 3 + err);
        this.plan.push({ at: this.frame + at, g: true, press: 'G', hold: 10 });
        return;
      }
      if (r < parryP + ssP && f.actionable()) {
        out.lat = this.rng() < 0.5 ? 1 : -1;
        this.tapSide = out.lat;
        this.plan.push({ at: this.frame + 1, lat: 0 });
        return;
      }
      if (r < parryP + ssP + guardP) {
        this.plan.push({ at: this.frame, g: true, hold: op.len - seen.mt + 6 });
        return;
      }
      // 割り込み（相手の出が遅いとき）
      const fast = this.fastest(dist, Math.max(0, left - this.lv.react * 0.5));
      if (fast && this.rng() < 0.6) { this.press(out, fast); this.mode = 'neutral'; return; }
      // 下がる
      if (this.rng() < 0.4) { this.backstep = 2; }
      this.mode = 'neutral';
    }

    vulnerableFrames(seen, o) {
      if (seen.state === 'parried' || seen.state === 'crush' || (seen.state === 'hit' && o.react && o.react.name === 'stagger')) return Math.max(0, (o.reactLen || 30) - (o.t || 0) - 4);
      if (seen.state === 'move' && seen.move && seen.move.hits) {
        const last = Math.max.apply(null, seen.move.hits.map((h) => h.to));
        if (seen.mt > last) return Math.max(0, seen.move.anim.len - seen.mt - 2);
      }
      if (seen.state === 'getup' && o.t > 18) return 8;
      if (seen.state === 'backstep' && o.t > 12) return 6;
      return 0;
    }

    // 間に合う技のうち一番強いもの
    punish(dist, frames, out, best) {
      let pick = null, score = -1;
      for (const id in this.prof) {
        const p = this.prof[id];
        if (p.kind === 'throw' || id === 'super' || id === 'throwHit' || this.f.moves[id].hidden && !this.f.moves[id].charge) continue;
        if (id === 'VC' || id.startsWith('ss') || id.startsWith('d')) continue;
        if (p.startup > frames || dist > p.reach) continue;
        const s = p.dmg + (best ? 0 : -p.startup * 0.3);
        if (s > score) { score = s; pick = id; }
      }
      if (!pick) return false;
      this.press(out, pick);
      this.cool = 4;
      return true;
    }
    fastest(dist, maxStartup) {
      let pick = null, su = 99;
      for (const id in this.prof) {
        const p = this.prof[id];
        if (p.kind === 'throw' || id === 'super' || this.f.moves[id].hidden || id === 'VC' || id.startsWith('ss') || id.startsWith('d')) continue;
        if (dist > p.reach || p.startup > maxStartup) continue;
        if (p.startup < su) { su = p.startup; pick = id; }
      }
      return pick;
    }
    // 技を出す入力
    press(out, id) {
      if (id === 'throw') { out.pT = 1; return; }
      if (id === 'super') { out.pS = 1; return; }
      const btn = id.replace(/^[46]/, '').replace(/^ss/, '').replace(/^d/, '');
      if (id[0] === '6') out.fwd = 1;
      if (id[0] === '4') out.fwd = -1;
      out['p' + btn[0]] = 1; out[btn[0]] = 1;
      if (id === 'VC') { this.plan.push({ at: this.frame + 1, holdV: 12 }); }
      this.lastAtk = id;
    }

    // 攻めの判断
    decide(dist, b, out) {
      const f = this.f, o = f.opp, lv = this.lv;
      const range = this.style.range;
      // 失敗（判断ミス）
      if (this.rng() < lv.mistake) { if (this.rng() < 0.5) this.pressRandom(out, dist); return; }
      if (this.rng() > lv.aggr) return;
      const cands = [];
      const guardHabit = this.habit.guardF / this.habit.frames;
      const sideHabit = this.habit.side / (this.habit.frames / 60 + 1);
      for (const id in this.prof) {
        const p = this.prof[id];
        const m = f.moves[id];
        if (m.hidden || id === 'super' || id.startsWith('ss') || id.startsWith('d') || id === 'throwHit') continue;
        if (dist > p.reach + 0.05 || dist < (p.min || 0)) continue;
        let w = 1 + (this.style.prefer[id] || 0);
        w *= 1 + Math.max(0, p.blockAdv + 8) * 0.06; // ガードされても安全な技を好む
        if (p.kind === 'throw') w *= 0.25 + lv.adapt * guardHabit * 5;
        if (p.kind === 'K') w *= 1 + lv.adapt * guardHabit * 2;
        if (p.kind === 'H') w *= 1 + lv.adapt * sideHabit * 1.2;
        if (id === 'VC') w *= 0.15 + lv.adapt * guardHabit * 1.5;
        if (p.startup > 20) w *= 0.6;
        if (this.style.armorVs && m.armor) w *= 1 + lv.adapt * (this.habitRate('H') + this.habitRate('V') + this.habitRate('K')) * 2.5;
        cands.push([id, w]);
      }
      if (!cands.length) return;
      let tot = cands.reduce((s, c) => s + c[1], 0), r = this.rng() * tot;
      for (const c of cands) { r -= c[1]; if (r <= 0) { this.press(out, c[0]); this.cool = 8 + Math.floor(this.rng() * 10); return; } }
    }
    pressRandom(out, dist) {
      const ids = Object.keys(this.prof).filter((id) => !this.f.moves[id].hidden && id !== 'super' && !id.startsWith('ss') && id !== 'throwHit');
      this.press(out, ids[Math.floor(this.rng() * ids.length)]);
      this.cool = 12;
    }

    // 位置取り
    move(out, dist, b) {
      const f = this.f, st = this.style;
      if (out.fwd || out.pH || out.pV || out.pK || out.pT || out.pS) return;
      if (this.backstep) { this.backstep--; if (this.backstep === 1) out.fwd = -1; else if (this.backstep === 0) { out.fwd = 0; } return; }
      const want = st.range * (0.85 + 0.3 * Math.sin(this.frame * 0.013 + this.f.idx));
      // 場外が近いと横へ逃げる
      const edge = b.outside(f.pos);
      if (edge > -1.4) {
        if (!this.edgeDir) this.edgeDir = this.rng() < 0.5 ? 1 : -1;
        if (this.frame % 40 === 0) { out.lat = this.edgeDir; }
        out.fwd = dist > 1.3 ? 1 : 0;
        return;
      }
      this.edgeDir = 0;
      if (dist > want + 0.8 && this.rng() < 0.04) { out.fwd = 1; this.dashT = 10; }
      if (this.dashT > 0) { this.dashT--; out.fwd = (this.dashT === 10 || this.dashT === 9) ? 0 : 1; return; }
      // 相手の間合いの中では、ときどき構えて待つ
      const oReach = this.oppReach || (this.oppReach = Math.max.apply(null, Object.values(this.oprof || { a: { reach: 1.8 } }).map((p) => p.kind === 'throw' ? 0 : p.reach)) * 0.85);
      const danger = dist < oReach ? 1 : dist < oReach + 0.6 ? 0.4 : 0;
      const mash = 1 + this.lv.adapt * Math.max(0, (this.press_ || 0) - 4) * 0.25; // 振りまくる相手には構える
      if (danger && this.rng() < this.lv.guard * 0.06 * danger * mash && !this.plan.some((p) => p.g)) this.plan.push({ at: this.frame, g: true, hold: 12 + Math.floor(this.rng() * 26) });
      if (dist > want + 0.25) out.fwd = 1;
      else if (dist < want - 0.35 && (st.keepAway || this.rng() < 0.5)) out.fwd = -1;
      // ときどき回り込む
      if (this.rng() < 0.012) { this.circle = 20 + Math.floor(this.rng() * 30); this.circleDir = this.rng() < 0.5 ? 1 : -1; }
      if (this.circle > 0) { this.circle--; out.lat = this.circleDir; out.fwd = 0; }
    }

    // 押しっぱなし系
    runPlan(out) {
      for (let i = this.plan.length - 1; i >= 0; i--) {
        const p = this.plan[i];
        if (this.frame < p.at) continue;
        if (p.press === 'G' && this.frame === p.at) out.pG = 1;
        if (p.g) { out.G = 1; p.hold--; if (p.hold <= 0) this.plan.splice(i, 1); continue; }
        if (p.holdV !== undefined) { out.V = 1; p.holdV--; if (p.holdV <= 0) this.plan.splice(i, 1); continue; }
        if (p.lat !== undefined) { this.plan.splice(i, 1); continue; }
        this.plan.splice(i, 1);
      }
    }
    applyHold(out) { return out; }
  }
  HN.AI = AI;
})(typeof window !== 'undefined' ? window : globalThis);
