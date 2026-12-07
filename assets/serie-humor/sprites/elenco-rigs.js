/**
 * Piff Paff Gym — Rigs 2D Articulados Reutilizáveis v2 (Série Humor & Anatomia)
 * Esqueleto 2D suave com juntas arredondadas, cel-shading, walk-cycle real,
 * flexão muscular, expressões faciais exageradas e lip-sync por áudio!
 */
(function (global) {
  const INK = '#0b0c10';

  function strokeFill(ctx, fill, lw = 5.5) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw > 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  // ---------- 1. MAROMBA RAIZ (PROTAGONISTA ARTICULADO) ----------
  function drawMarombaRig(ctx, p = {}) {
    const {
      x = 540, y = 1350, scale = 1.0, flipX = false,
      // Convenção Canvas: +ang gira horário (p/ ESQUERDA na tela); -ang gira anti-horário (p/ DIREITA na tela)
      hipL = 0.14, kneeL = -0.10, hipR = -0.14, kneeR = 0.10,
      sitting = false,
      torsoLean = 0,
      chestPuff = 0,
      trapSwell = 0,
      lumbarSwell = 0,
      // Braços: shL > 0 levanta braço esquerdo p/ fora/cima; shR < 0 levanta braço direito p/ fora/cima
      shL = 0.35, elL = 0.4, shR = -0.35, elR = -0.4,
      bicepPump = 0,
      headTilt = 0,
      expr = 'cocky', // cocky | hyper | strain | chill | proud | shock
      mouthOpen = 0,
      blink = false,
      faceFlush = 0,
      propLeft = null,
      propRight = null,
    } = p;

    const skin = '#cc7e54';
    const skinDark = '#9c5633';
    const skinHi = '#e6a078';
    const tank = '#10e87a';
    const tankDark = '#059652';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flipX ? -1 : 1) * scale, scale);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 8, sitting ? 175 : 155, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    const hipY = sitting ? -260 : -355;

    // --- PERNAS FININHAS DE FRANGO (NUNCA TREINA PERNA!) ---
    function drawChickenLeg(ox, hipAng, kneeAng, isRight) {
      ctx.save();
      ctx.translate(ox, hipY);
      ctx.rotate(hipAng);
      // Coxa fina com joelho arredondado
      ctx.beginPath();
      ctx.moveTo(-24, -6);
      ctx.quadraticCurveTo(-28, 82, -16, 165);
      ctx.arc(0, 165, 16, Math.PI, 0, true);
      ctx.quadraticCurveTo(28, 82, 24, -6);
      ctx.closePath();
      strokeFill(ctx, isRight ? skin : skinDark, 5.5);

      // Canela palito!
      ctx.translate(0, 165);
      ctx.rotate(kneeAng);
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.quadraticCurveTo(-20, 68, -10, 164);
      ctx.lineTo(10, 164);
      ctx.quadraticCurveTo(18, 68, 14, -4);
      ctx.closePath();
      strokeFill(ctx, isRight ? skin : skinDark, 5.5);

      // Tênis apontando pro lado certo
      ctx.translate(0, 162);
      ctx.rotate(-(hipAng + kneeAng));
      const dir = isRight ? 1 : -1;
      ctx.save();
      ctx.scale(dir, 1);
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.lineTo(18, -12);
      ctx.quadraticCurveTo(54, 0, 52, 24);
      ctx.lineTo(-26, 24);
      ctx.closePath();
      strokeFill(ctx, '#5c5f4c', 5.5);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(-24, 15, 74, 9);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.strokeRect(-24, 15, 74, 9);
      ctx.restore();
      ctx.restore();
    }

    drawChickenLeg(-46, hipL, kneeL, false);
    drawChickenLeg(46, hipR, kneeR, true);

    // --- QUADRIL & SHORTINHO ---
    ctx.save();
    ctx.translate(0, hipY);
    ctx.beginPath();
    ctx.roundRect(-84, -42, 168, 92, 22);
    strokeFill(ctx, '#1b202b', 5.5);
    ctx.fillStyle = tank;
    ctx.fillRect(-81, -30, 14, 68);
    ctx.fillRect(67, -30, 14, 68);

    // --- TRONCO ARTICULADO ---
    ctx.rotate(torsoLean);

    // LOMBAR GIGANTE INCHADA (CENA 6)
    if (lumbarSwell > 0.02) {
      ctx.save();
      const s = lumbarSwell;
      const lg = ctx.createRadialGradient(0, -60, 10, 0, -60, 165);
      lg.addColorStop(0, '#f87171'); lg.addColorStop(0.6, '#dc2626'); lg.addColorStop(1, '#7f1d1d');
      ctx.beginPath(); ctx.ellipse(-92 * s, -60, 58 * s, 76 * s, -0.2, 0, Math.PI * 2); strokeFill(ctx, lg, 6);
      ctx.beginPath(); ctx.ellipse(92 * s, -60, 58 * s, 76 * s, 0.2, 0, Math.PI * 2); strokeFill(ctx, lg, 6);
      ctx.restore();
    }

    // TRAPÉZIO & PESCOÇO GIGANTE (CENA 6)
    if (trapSwell > 0.02) {
      ctx.save();
      const s = trapSwell;
      const tg = ctx.createLinearGradient(0, -470, 0, -260);
      tg.addColorStop(0, '#ef4444'); tg.addColorStop(0.55, '#d97757'); tg.addColorStop(1, '#9e5633');
      ctx.beginPath();
      ctx.moveTo(-165, -275);
      ctx.bezierCurveTo(-175, -430 * s - 275 * (1 - s), -78, -485 * s - 275 * (1 - s), 0, -455 * s - 275 * (1 - s));
      ctx.bezierCurveTo(78, -485 * s - 275 * (1 - s), 175, -430 * s - 275 * (1 - s), 165, -275);
      ctx.closePath();
      strokeFill(ctx, tg, 6.5);
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-105, -330); ctx.quadraticCurveTo(-65, -395 * s - 330 * (1 - s), -25, -420 * s - 330 * (1 - s));
      ctx.moveTo(105, -330); ctx.quadraticCurveTo(65, -395 * s - 330 * (1 - s), 25, -420 * s - 330 * (1 - s));
      ctx.stroke();
      ctx.restore();
    }

    // --- BRAÇO ARTICULADO SIMÉTRICO (ZERO TORÇÃO! BÍCEPS INFLA CLEAN!) ---
    function drawHugeArm(sx, sy, shAng, elAng, isLeft, propFn) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(shAng);

      // Ombro deltóide bola gigante com brilho cel-shaded
      ctx.beginPath(); ctx.arc(0, 6, 58 + chestPuff * 5, 0, Math.PI * 2); strokeFill(ctx, skin, 5.5);
      ctx.fillStyle = skinHi;
      ctx.beginPath(); ctx.ellipse(isLeft ? -16 : 16, -16, 20, 11, isLeft ? -0.5 : 0.5, 0, Math.PI * 2); ctx.fill();

      // Braço superior (sempre simétrico — bíceps para o lado de dentro/frente!)
      const bOut = 48 + bicepPump * 26;
      const bIn = 40 + bicepPump * 12;
      ctx.beginPath();
      ctx.moveTo(-34, 18);
      ctx.quadraticCurveTo(-bOut, 84, -28, 148);
      ctx.arc(0, 148, 28, Math.PI, 0, true); // cotovelo arredondado!
      ctx.quadraticCurveTo(bIn, 84, 34, 18);
      ctx.closePath();
      strokeFill(ctx, skin, 5.5);

      // Curva anatômica do bíceps
      ctx.strokeStyle = skinDark; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, 48); ctx.quadraticCurveTo(-bOut * 0.65, 86, -10, 122);
      ctx.stroke();

      // Antebraço articulado
      ctx.translate(0, 148);
      ctx.rotate(elAng);
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, Math.PI * 2);
      strokeFill(ctx, skin, 5);
      ctx.beginPath();
      ctx.moveTo(-27, 0);
      ctx.quadraticCurveTo(-34, 62, -21, 134);
      ctx.lineTo(21, 134);
      ctx.quadraticCurveTo(34, 62, 27, 0);
      ctx.closePath();
      strokeFill(ctx, skin, 5.5);

      // Pulseira dourada no braço direito
      if (!isLeft) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-23, 108, 46, 12);
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.strokeRect(-23, 108, 46, 12);
      }

      // Mão / Punho + Prop
      ctx.translate(0, 138);
      if (propFn) {
        ctx.save();
        propFn(ctx, shAng + elAng + torsoLean);
        ctx.restore();
      }
      ctx.beginPath(); ctx.roundRect(-25, -18, 50, 40, 14); strokeFill(ctx, skin, 5.5);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-10, -15); ctx.lineTo(-10, 16);
      ctx.moveTo(3, -15); ctx.lineTo(3, 16);
      ctx.moveTo(15, -13); ctx.lineTo(15, 14);
      ctx.stroke();

      ctx.restore();
    }

    // Braço esquerdo (atrás do peito)
    drawHugeArm(-136 - chestPuff * 10, -278, shL, elL, true, propLeft);

    // --- TORSO EM V GIGANTE + REGATA CAVADA VERDE NEON ---
    const tw = 148 + chestPuff * 16;
    ctx.beginPath();
    ctx.moveTo(-78, -28);
    ctx.quadraticCurveTo(-128, -162, -tw, -292);
    ctx.quadraticCurveTo(-78, -342, 0, -338);
    ctx.quadraticCurveTo(78, -342, tw, -292);
    ctx.quadraticCurveTo(128, -162, 78, -28);
    ctx.closePath();
    strokeFill(ctx, skin, 5.5);

    // Peitoral gigante
    ctx.beginPath();
    ctx.moveTo(-112, -242);
    ctx.quadraticCurveTo(-56, -186, -4, -222);
    ctx.quadraticCurveTo(56, -186, 112, -242);
    ctx.strokeStyle = skinDark; ctx.lineWidth = 5.5; ctx.stroke();

    // Regata cavada verde neon
    ctx.beginPath();
    ctx.moveTo(-78, -24);
    ctx.quadraticCurveTo(-94, -124, -70, -178);
    ctx.quadraticCurveTo(-108, -236, -90, -326);
    ctx.lineTo(-66, -332);
    ctx.quadraticCurveTo(-46, -218, 0, -204);
    ctx.quadraticCurveTo(46, -218, 66, -332);
    ctx.lineTo(90, -326);
    ctx.quadraticCurveTo(108, -236, 70, -178);
    ctx.quadraticCurveTo(94, -124, 78, -24);
    ctx.closePath();
    strokeFill(ctx, tank, 5.5);

    // Sombra lateral na regata
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = tankDark;
    ctx.beginPath(); ctx.moveTo(38, -194); ctx.lineTo(79, -24); ctx.lineTo(52, -24); ctx.lineTo(20, -188); ctx.fill();
    ctx.restore();

    // Corrente de ouro
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, -330, 52, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -330, 56, 0.25, Math.PI - 0.25); ctx.stroke();

    ctx.fillStyle = '#043d22';
    ctx.font = '900 17px "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MAROMBA', 0, -135);
    ctx.fillText('RAIZ', 0, -116);

    // --- CABEÇA PEQUENA & SUPER EXPRESSIVA COM LIP-SYNC ---
    ctx.save();
    ctx.translate(0, -362);
    ctx.rotate(headTilt);

    ctx.beginPath(); ctx.roundRect(-28, -24, 56, 48, 12); strokeFill(ctx, skinDark, 5);

    const faceColor = faceFlush > 0.1
      ? `rgb(${Math.round(204 + 42 * faceFlush)}, ${Math.round(126 - 70 * faceFlush)}, ${Math.round(84 - 36 * faceFlush)})`
      : skin;

    ctx.beginPath(); ctx.arc(-47, -56, 13, 0, Math.PI * 2); strokeFill(ctx, faceColor, 5);
    ctx.beginPath(); ctx.arc(47, -56, 13, 0, Math.PI * 2); strokeFill(ctx, faceColor, 5);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(51, -45, 5, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-45, -104); ctx.quadraticCurveTo(0, -120, 45, -104);
    ctx.lineTo(43, -40); ctx.quadraticCurveTo(35, 0, 0, 6);
    ctx.quadraticCurveTo(-35, 0, -43, -40); ctx.closePath();
    strokeFill(ctx, faceColor, 5.5);

    // Cabelo espetado
    ctx.beginPath();
    ctx.moveTo(-45, -86); ctx.lineTo(-49, -118); ctx.lineTo(-26, -110);
    ctx.lineTo(-10, -148); ctx.lineTo(14, -122); ctx.lineTo(36, -142);
    ctx.lineTo(47, -106); ctx.lineTo(45, -86);
    ctx.quadraticCurveTo(0, -100, -45, -86); ctx.closePath();
    strokeFill(ctx, '#18181b', 5);

    // Cavanhaque
    ctx.beginPath();
    ctx.moveTo(-25, -24); ctx.quadraticCurveTo(0, -34, 25, -24);
    ctx.lineTo(21, -2); ctx.quadraticCurveTo(0, 10, -21, -2); ctx.closePath();
    strokeFill(ctx, '#18181b', 3);

    // Olhos
    if (blink) {
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-30, -68); ctx.lineTo(-8, -68); ctx.moveTo(8, -68); ctx.lineTo(30, -68); ctx.stroke();
    } else {
      const eyeR = (expr === 'hyper' || expr === 'shock') ? 16 : 11;
      ctx.beginPath(); ctx.ellipse(-20, -68, eyeR, eyeR * (expr === 'hyper' ? 1.15 : 0.8), 0, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4);
      ctx.beginPath(); ctx.ellipse(20, -68, eyeR, eyeR * (expr === 'hyper' ? 1.15 : 0.8), 0, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4);
      if (expr === 'hyper') {
        [-20, 20].forEach(ex => {
          ctx.fillStyle = '#06b6d4'; ctx.beginPath(); ctx.arc(ex, -68, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex, -68, 4, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(-18, -68, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(22, -68, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Sobrancelhas
    ctx.strokeStyle = '#18181b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    if (expr === 'strain') {
      ctx.moveTo(-34, -88); ctx.lineTo(-6, -77); ctx.moveTo(34, -88); ctx.lineTo(6, -77);
    } else if (expr === 'hyper' || expr === 'shock') {
      ctx.moveTo(-34, -92); ctx.quadraticCurveTo(-20, -104, -6, -90);
      ctx.moveTo(34, -92); ctx.quadraticCurveTo(20, -104, 6, -90);
    } else {
      ctx.moveTo(-34, -84); ctx.lineTo(-6, -82);
      ctx.moveTo(6, -86); ctx.quadraticCurveTo(22, -98, 36, -86);
    }
    ctx.stroke();

    ctx.strokeStyle = skinDark; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(4, -46); ctx.lineTo(-6, -44); ctx.stroke();

    // Boca Lip-Sync
    const mo = Math.max(0, Math.min(1, mouthOpen));
    if (expr === 'strain') {
      ctx.beginPath(); ctx.roundRect(-22, -32, 44, 18 + mo * 10, 6); strokeFill(ctx, '#ffffff', 4);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, -23); ctx.lineTo(22, -23); ctx.stroke();
    } else if (mo > 0.08) {
      const mh = 8 + mo * 22;
      ctx.beginPath();
      ctx.moveTo(-22, -28); ctx.quadraticCurveTo(0, -32, 22, -28);
      ctx.quadraticCurveTo(18, -26 + mh, 0, -24 + mh); ctx.quadraticCurveTo(-18, -26 + mh, -22, -28);
      ctx.closePath(); strokeFill(ctx, '#450a0a', 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-16, -28, 32, 7);
      if (mh > 14) { ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.ellipse(0, -25 + mh * 0.72, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.beginPath();
      ctx.moveTo(-22, -27); ctx.quadraticCurveTo(0, -14, 24, -30);
      ctx.quadraticCurveTo(14, -10, -20, -22); ctx.closePath();
      strokeFill(ctx, '#ffffff', 3.5);
    }
    ctx.restore();

    // Braço direito (na frente!)
    drawHugeArm(136 + chestPuff * 10, -278, shR, elR, false, propRight);

    ctx.restore(); // tronco
    ctx.restore(); // Maromba
  }

  // ---------- 2. FRANGO INICIANTE (ARTICULADO & TREMENDO DE ADMIRAÇÃO) ----------
  function drawFrangoRig(ctx, p = {}) {
    const { x = 860, y = 1350, scale = 1.0, t = 0, starEyes = true, jawDrop = 0.8 } = p;
    const tremble = Math.sin(t * 34) * 3;
    const skin = '#f5c6a5';

    ctx.save();
    ctx.translate(x + tremble * 0.4, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 8, 92, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Pernas super magrinhas tremendo simetricamente (joelhos batendo de nervoso!)
    const kShake = Math.sin(t * 26) * 5;
    [-26, 26].forEach((lx) => {
      const kIn = lx < 0 ? (6 + kShake) : (-6 - kShake);
      ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(lx, -275); ctx.lineTo(lx + kIn, -145); ctx.lineTo(lx, -20); ctx.stroke();
      ctx.strokeStyle = skin; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(lx, -275); ctx.lineTo(lx + kIn, -145); ctx.lineTo(lx, -20); ctx.stroke();

      // Meia branca
      ctx.fillStyle = '#ffffff'; ctx.fillRect(lx - 10, -46, 20, 26);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(lx - 10, -46, 20, 26);

      // Tênis neon colorido
      ctx.beginPath(); ctx.roundRect(lx - 26, -24, 58, 28, 12); strokeFill(ctx, '#bef264', 5);
      ctx.fillStyle = '#fb923c'; ctx.fillRect(lx - 14, -22, 22, 14);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(lx - 24, -4, 54, 9);
    });

    // Bermuda folgada
    ctx.beginPath();
    ctx.moveTo(-58, -320); ctx.lineTo(58, -320);
    ctx.lineTo(68, -225); ctx.lineTo(8, -225); ctx.lineTo(0, -255);
    ctx.lineTo(-8, -225); ctx.lineTo(-68, -225); ctx.closePath();
    strokeFill(ctx, '#334155', 5);

    const bob = Math.sin(t * 6) * 4;
    ctx.save(); ctx.translate(0, bob);
    // Camiseta larga cinza
    ctx.beginPath();
    ctx.moveTo(-66, -495); ctx.lineTo(-104, -415); ctx.lineTo(-76, -395); ctx.lineTo(-66, -430);
    ctx.lineTo(-76, -295); ctx.lineTo(76, -295); ctx.lineTo(66, -430); ctx.lineTo(76, -395);
    ctx.lineTo(104, -415); ctx.lineTo(66, -495); ctx.closePath();
    strokeFill(ctx, '#d4d8e1', 5);

    // Braços fininhos segurando halter rosa 2kg
    ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-82, -415); ctx.lineTo(-92, -372); ctx.lineTo(-28, -390);
    ctx.moveTo(82, -415); ctx.lineTo(92, -372); ctx.lineTo(28, -390); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-82, -415); ctx.lineTo(-92, -372); ctx.lineTo(-28, -390);
    ctx.moveTo(82, -415); ctx.lineTo(92, -372); ctx.lineTo(28, -390); ctx.stroke();

    // Halterzinho rosa 2kg
    ctx.save(); ctx.translate(0, -390 + tremble * 0.6);
    ctx.beginPath(); ctx.roundRect(-42, -16, 22, 34, 8); strokeFill(ctx, '#ec4899', 4);
    ctx.beginPath(); ctx.roundRect(20, -16, 22, 34, 8); strokeFill(ctx, '#ec4899', 4);
    ctx.beginPath(); ctx.roundRect(-22, -6, 44, 12, 4); strokeFill(ctx, '#f472b6', 4);
    ctx.restore();

    // Cabeça & cabelo bagunçado
    ctx.save(); ctx.translate(0, -565); ctx.rotate(Math.sin(t * 4) * 0.04);
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 64, 0, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
    ctx.beginPath();
    ctx.moveTo(-56, -15); ctx.lineTo(-76, -42); ctx.lineTo(-50, -52); ctx.lineTo(-56, -86);
    ctx.lineTo(-18, -72); ctx.lineTo(4, -98); ctx.lineTo(24, -74); ctx.lineTo(62, -88);
    ctx.lineTo(54, -46); ctx.lineTo(74, -30); ctx.lineTo(54, -10);
    ctx.quadraticCurveTo(0, -45, -56, -15); ctx.closePath();
    strokeFill(ctx, '#6b4226', 5);

    [-22, 22].forEach(ex => {
      ctx.beginPath(); ctx.arc(ex, -8, 19, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4);
      if (starEyes) {
        const sr = 11 + Math.sin(t * 14) * 3;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(ex + Math.cos(a) * sr, -8 + Math.sin(a) * sr);
          ctx.lineTo(ex + Math.cos(a + Math.PI / 4) * (sr * 0.3), -8 + Math.sin(a + Math.PI / 4) * (sr * 0.3));
        }
        ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      }
    });

    ctx.beginPath(); ctx.ellipse(0, 32, 16, 12 + jawDrop * 14, 0, 0, Math.PI * 2); strokeFill(ctx, '#450a0a', 4);
    ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.ellipse(0, 40, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }

  // ---------- 3. PERSONAL PACIENTE (BALANÇANDO A CABEÇA & FACEPALM REAL NA TESTA!) ----------
  function drawPersonalRig(ctx, p = {}) {
    const { x = 180, y = 1340, scale = 0.9, t = 0, headShake = 0, facepalm = 1 } = p;
    const skin = '#e7b18e';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 8, 100, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Calça cinza com faixa verde
    ctx.beginPath();
    ctx.moveTo(-58, -340); ctx.lineTo(58, -340);
    ctx.lineTo(64, -22); ctx.lineTo(14, -22); ctx.lineTo(0, -210);
    ctx.lineTo(-14, -22); ctx.lineTo(-64, -22); ctx.closePath();
    strokeFill(ctx, '#4b5563', 5);
    ctx.fillStyle = '#10b981'; ctx.fillRect(-60, -330, 8, 300); ctx.fillRect(52, -330, 8, 300);

    ctx.beginPath(); ctx.roundRect(-72, -24, 62, 26, 10); strokeFill(ctx, '#18181b', 5);
    ctx.beginPath(); ctx.roundRect(10, -24, 62, 26, 10); strokeFill(ctx, '#18181b', 5);

    // Braço esquerdo segurando prancheta
    ctx.save();
    ctx.translate(-74, -505);
    ctx.rotate(0.12 + Math.sin(t * 2.5) * 0.04);
    ctx.beginPath(); ctx.roundRect(-20, 0, 40, 190, 18); strokeFill(ctx, skin, 5);
    ctx.translate(-10, 175); ctx.rotate(-0.15);
    ctx.beginPath(); ctx.roundRect(-54, -44, 108, 134, 12); strokeFill(ctx, '#b47b44', 5);
    ctx.beginPath(); ctx.roundRect(-42, -30, 84, 106, 6); strokeFill(ctx, '#f8fafc', 3);
    ctx.fillStyle = '#64748b';
    for (let ly = -12; ly <= 48; ly += 18) ctx.fillRect(-30, ly, 58, 5);
    ctx.restore();

    // Polo escura com faixa verde
    ctx.beginPath(); ctx.roundRect(-78, -535, 156, 205, 28); strokeFill(ctx, '#1e2c44', 5);
    ctx.fillStyle = '#10e87a'; ctx.fillRect(-75, -472, 150, 16);

    // Cordão com apito & cronômetro
    ctx.save(); ctx.translate(0, -525); ctx.rotate(Math.sin(t * 3.5) * 0.14);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(0, 96); ctx.lineTo(22, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 104, 18, 0, Math.PI * 2); strokeFill(ctx, '#e2e8f0', 4);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(-20, 62, 16, 24);
    ctx.restore();

    // Cabeça balançando de decepção
    const hx = headShake * 10;
    ctx.save();
    ctx.translate(hx, -595);
    ctx.rotate(headShake * 0.12);
    ctx.beginPath(); ctx.ellipse(0, 0, 54, 62, 0, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
    ctx.beginPath(); ctx.arc(0, 12, 48, 0.15, Math.PI - 0.15); strokeFill(ctx, '#5c4033', 4);
    ctx.beginPath(); ctx.arc(0, -24, 52, Math.PI + 0.35, -0.35); strokeFill(ctx, '#5c4033', 4);
    ctx.fillStyle = 'rgba(88,28,135,0.28)';
    ctx.beginPath(); ctx.ellipse(-20, -2, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, -2, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-32, -8); ctx.quadraticCurveTo(-20, 2, -8, -8);
    ctx.moveTo(8, -8); ctx.quadraticCurveTo(20, 2, 32, -8);
    ctx.moveTo(-18, 28); ctx.quadraticCurveTo(0, 18, 18, 28); ctx.stroke();
    ctx.restore();

    // Braço direito dobrando até a TESTA/NARIZ (FACEPALM REAL!)
    ctx.save();
    ctx.translate(74, -505);
    // Desenha braço contínuo dobrado até o nariz (hx + 12, -595)
    const elbowX = 48, elbowY = -18;
    const handX = -62 + hx, handY = -92;
    ctx.strokeStyle = INK; ctx.lineWidth = 42; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(elbowX, elbowY); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(elbowX, elbowY); ctx.lineTo(handX, handY); ctx.stroke();
    // Mão beliscando o nariz!
    ctx.beginPath(); ctx.arc(handX, handY, 22, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
    ctx.restore();

    ctx.restore();
  }

  // ---------- 4. SECO DEFINIDO (ANDANDO + MARMITA DENTRO DA TELA + APONTANDO E RINDO!) ----------
  function drawSecoRig(ctx, p = {}) {
    const { x = 795, y = 1360, scale = 0.92, t = 0, walking = false, laughing = true } = p;
    const skin = '#d38a5d';
    const walk = walking ? Math.sin(t * 9) : 0;
    const laughBob = laughing ? Math.abs(Math.sin(t * 14)) * 14 : 0;

    ctx.save();
    ctx.translate(x, y - laughBob);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 8 + laughBob, 108, 18, 0, 0, Math.PI * 2); ctx.fill();

    // Pernas trincadas com walk-cycle real!
    [[-34, walk * 0.45], [34, -walk * 0.45]].forEach(([lx, ang]) => {
      ctx.save();
      ctx.translate(lx, -345); ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-32, 90, -17, 175);
      ctx.arc(0, 175, 17, Math.PI, 0, true); ctx.quadraticCurveTo(32, 90, 26, 0); ctx.closePath();
      strokeFill(ctx, skin, 5);
      ctx.translate(0, 172); ctx.rotate(ang < 0 ? 0.25 * Math.abs(walk) : 0);
      ctx.beginPath();
      ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-22, 70, -13, 158);
      ctx.lineTo(13, 158); ctx.quadraticCurveTo(22, 70, 17, 0); ctx.closePath();
      strokeFill(ctx, skin, 5);
      ctx.beginPath(); ctx.roundRect(-34, 148, 64, 26, 10); strokeFill(ctx, '#18181b', 5);
      ctx.fillStyle = '#10e87a'; ctx.fillRect(-26, 162, 48, 7);
      ctx.restore();
    });

    ctx.beginPath(); ctx.roundRect(-72, -375, 144, 110, 20); strokeFill(ctx, '#111827', 5);
    ctx.strokeStyle = '#10e87a'; ctx.lineWidth = 6; ctx.strokeRect(-66, -365, 132, 90);

    ctx.save();
    ctx.translate(0, -370);
    ctx.rotate(laughing ? Math.sin(t * 14) * 0.06 : 0);

    // Braço esquerdo (na tela: apontando pro Maromba e rindo!)
    ctx.save();
    ctx.translate(-86, -185);
    ctx.rotate(laughing ? 1.15 + Math.sin(t * 14) * 0.16 : 0.25);
    ctx.beginPath(); ctx.roundRect(-22, 0, 44, 158, 20); strokeFill(ctx, skin, 5);
    ctx.beginPath(); ctx.roundRect(-17, 145, 34, 34, 12); strokeFill(ctx, skin, 5);
    ctx.beginPath(); ctx.roundRect(-9, 172, 14, 32, 6); strokeFill(ctx, skin, 4);
    ctx.restore();

    // Regata cinza escura com 6-pack marcado
    ctx.beginPath(); ctx.moveTo(-64, 0); ctx.lineTo(-92, -210); ctx.lineTo(92, -210); ctx.lineTo(64, 0); ctx.closePath();
    strokeFill(ctx, '#374151', 5);
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 4;
    for (let r = 0; r < 3; r++) {
      ctx.strokeRect(-38, -125 + r * 36, 34, 28);
      ctx.strokeRect(4, -125 + r * 36, 34, 28);
    }
    ctx.strokeStyle = '#10e87a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -210, 38, 0.1, Math.PI - 0.1); ctx.stroke();

    // Braço direito dobrado segurando a MARMITA na frente do corpo (100% dentro da tela!)
    ctx.save();
    ctx.translate(86, -185);
    ctx.strokeStyle = INK; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(42, 78); ctx.lineTo(2, 118); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 32;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(42, 78); ctx.lineTo(2, 118); ctx.stroke();
    // Marmita transparente (arroz, frango, brócolis!)
    ctx.translate(-8, 105);
    ctx.beginPath(); ctx.roundRect(-64, -36, 128, 72, 14); strokeFill(ctx, '#e2e8f0', 5);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-54, -26, 48, 52);
    ctx.fillStyle = '#d97706'; ctx.fillRect(0, -26, 54, 26);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 2, 54, 24);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-54, -26, 108, 52);
    ctx.restore();

    // Cabeça rindo muito!
    ctx.save();
    ctx.translate(0, -268); ctx.rotate(laughing ? Math.sin(t * 14) * 0.12 : 0);
    ctx.beginPath(); ctx.ellipse(0, 0, 50, 58, 0, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
    ctx.beginPath();
    for (let a = Math.PI + 0.1; a <= Math.PI * 2 - 0.1; a += 0.35) {
      ctx.arc(Math.cos(a) * 44, -22 + Math.sin(a) * 34, 18, 0, Math.PI * 2);
    }
    strokeFill(ctx, '#18181b', 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -8); ctx.quadraticCurveTo(-18, -22, -6, -8);
    ctx.moveTo(6, -8); ctx.quadraticCurveTo(18, -22, 30, -8); ctx.stroke();
    const lm = laughing ? (14 + Math.abs(Math.sin(t * 18)) * 16) : 10;
    ctx.beginPath();
    ctx.moveTo(-26, 10); ctx.lineTo(26, 10);
    ctx.quadraticCurveTo(22, 12 + lm, 0, 14 + lm); ctx.quadraticCurveTo(-22, 12 + lm, -26, 10); ctx.closePath();
    strokeFill(ctx, '#450a0a', 4);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-20, 11, 40, 7);
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // ---------- 5. MASCOTES INTERNOS ARTICULADOS (RAIO-X) ----------
  function drawHeartRig(ctx, x, y, r, t, hype = 1) {
    const beat = 1 + Math.pow(Math.abs(Math.sin(t * (10 + hype * 14))), 3) * (0.14 + hype * 0.12);
    const flail = Math.sin(t * 42) * 0.75;
    ctx.save();
    ctx.translate(x + Math.sin(t * 68) * 10 * hype, y + Math.cos(t * 74) * 8 * hype);
    ctx.scale(beat, 2 - beat * 0.96);

    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-32, 95); ctx.lineTo(-48 + Math.sin(t * 40) * 24, 152);
    ctx.moveTo(32, 95); ctx.lineTo(48 - Math.sin(t * 40) * 24, 152); ctx.stroke();
    ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-32, 95); ctx.lineTo(-48 + Math.sin(t * 40) * 24, 152);
    ctx.moveTo(32, 95); ctx.lineTo(48 - Math.sin(t * 40) * 24, 152); ctx.stroke();

    [[-1, flail], [1, -flail]].forEach(([s, ang]) => {
      ctx.save(); ctx.translate(s * 92, 18); ctx.rotate(ang);
      ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 62, -26); ctx.stroke();
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 62, -26); ctx.stroke();
      ctx.restore();
    });

    ctx.beginPath(); ctx.roundRect(-55, -142, 34, 65, 14); strokeFill(ctx, '#38bdf8', 6);
    ctx.beginPath(); ctx.roundRect(-12, -155, 42, 75, 16); strokeFill(ctx, '#f97316', 6);
    ctx.beginPath(); ctx.roundRect(30, -132, 32, 58, 14); strokeFill(ctx, '#f472b6', 6);

    ctx.beginPath();
    ctx.moveTo(0, 122); ctx.bezierCurveTo(-132, 62, -125, -92, -32, -98);
    ctx.bezierCurveTo(0, -102, 22, -78, 34, -92); ctx.bezierCurveTo(126, -90, 132, 62, 0, 122); ctx.closePath();
    strokeFill(ctx, '#ef4444', 7);

    [-36, 36].forEach(ex => {
      ctx.beginPath(); ctx.arc(ex, -14, 28, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 5);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + Math.sin(t * 50) * 4, -14 + Math.cos(t * 55) * 4, 9, 0, Math.PI * 2); ctx.fill();
    });
    ctx.beginPath(); ctx.ellipse(0, 48, 38, 26 + Math.abs(Math.sin(t * 32)) * 12, 0, 0, Math.PI * 2); strokeFill(ctx, '#450a0a', 5);
    ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.ellipse(0, 62, 24, 10, 0, 0, Math.PI * 2); ctx.fill();

    [[-108, -68], [108, -58], [0, -68]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy + Math.sin(t * 20) * 8, 9, 0, Math.PI * 2); strokeFill(ctx, '#38bdf8', 3);
    });
    ctx.restore();
  }

  // Coluna Lombar centralizada perfeitamente dentro do círculo Raio-X!
  function drawLumbarRig(ctx, x, y, t, pain = 1) {
    const bend = Math.sin(t * 5.0) * 0.16 * pain;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.82, 0.82);

    // Perninhas bambas na esquerda inferior
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-105, 86); ctx.lineTo(-112, 152); ctx.lineTo(-132, 152);
    ctx.moveTo(-64, 86); ctx.lineTo(-60, 152); ctx.lineTo(-42, 152);
    ctx.stroke();

    // 5 Vértebras formando um arco curvado centralizado (-85 -> +85)
    const segs = 5;
    let cx = -85, cy = 84;
    let ang = -0.18 + bend * 0.5; // começa quase vertical apontando pra cima!
    for (let i = 0; i < segs; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      if (i > 0) {
        ctx.beginPath(); ctx.roundRect(-38, -12, 76, 20, 10); strokeFill(ctx, '#ef4444', 5);
      }
      ctx.beginPath(); ctx.roundRect(-42, -50, 84, 42, 14); strokeFill(ctx, '#f8fafc', 6);
      ctx.beginPath(); ctx.roundRect(-58, -40, 20, 20, 7); strokeFill(ctx, '#e2e8f0', 5);
      ctx.restore();

      cx += Math.sin(ang) * 58;
      cy -= Math.cos(ang) * 58;
      ang += 0.58 + bend * 0.25;
    }

    // Cabeça da vértebra final na direita chorando e gritando de dor!
    ctx.save();
    ctx.translate(cx + 12, cy + 16);
    ctx.rotate(Math.sin(t * 26) * 0.09);
    ctx.beginPath(); ctx.roundRect(-50, -46, 100, 92, 24); strokeFill(ctx, '#f8fafc', 6);
    // Braços tremendo
    ctx.strokeStyle = INK; ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-34, 40); ctx.lineTo(-40 + Math.sin(t * 32) * 8, 104);
    ctx.moveTo(34, 40); ctx.lineTo(40 - Math.sin(t * 32) * 8, 104); ctx.stroke();
    [-19, 19].forEach(ex => {
      ctx.beginPath(); ctx.arc(ex, -10, 15, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4);
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(ex, -4, 10, 0, Math.PI); ctx.fill();
      const drop = (t * 2.5) % 1;
      ctx.beginPath(); ctx.arc(ex + (ex < 0 ? -18 : 18), -6 + drop * 45, 7, 0, Math.PI * 2); strokeFill(ctx, '#38bdf8', 2.5);
    });
    ctx.beginPath(); ctx.ellipse(0, 22, 22, 15 + Math.abs(Math.sin(t * 24)) * 8, 0, 0, Math.PI * 2); strokeFill(ctx, '#450a0a', 4);
    ctx.restore();

    ctx.restore();
  }

  function drawBicepsRig(ctx, x, y, t, mode = 'bored', mouthOpen = 0) {
    const shiver = mode === 'freeze' ? Math.sin(t * 55) * 6 : 0;
    const footTap = mode === 'bored' ? Math.abs(Math.sin(t * 10)) * 18 : 0;
    const talkBounce = mode === 'bored' ? mouthOpen * 8 : 0;

    ctx.save();
    ctx.translate(x + shiver, y - talkBounce);

    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 110); ctx.lineTo(-34, 175);
    ctx.moveTo(28, 110); ctx.lineTo(34, 175 - footTap * 0.5); ctx.stroke();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-28, 110); ctx.lineTo(-34, 175);
    ctx.moveTo(28, 110); ctx.lineTo(34, 175 - footTap * 0.5); ctx.stroke();

    ctx.beginPath(); ctx.roundRect(-62, 166, 48, 22, 10); strokeFill(ctx, '#52525b', 5);
    ctx.save(); ctx.translate(34, 174); ctx.rotate(-footTap * 0.025);
    ctx.beginPath(); ctx.roundRect(-14, -8, 48, 22, 10); strokeFill(ctx, '#52525b', 5); ctx.restore();

    ctx.beginPath(); ctx.roundRect(-20, -172, 40, 44, 12); strokeFill(ctx, '#fef3c7', 5);
    ctx.beginPath(); ctx.roundRect(-18, 100, 36, 36, 10); strokeFill(ctx, '#fef3c7', 5);

    ctx.beginPath();
    ctx.moveTo(0, -148); ctx.bezierCurveTo(108, -96, 108, 72, 0, 120);
    ctx.bezierCurveTo(-108, 72, -108, -96, 0, -148); ctx.closePath();
    strokeFill(ctx, mode === 'freeze' ? '#dc4c58' : '#ef4444', 7);

    ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 3.5;
    [-46, -22, 22, 46].forEach(fx => {
      ctx.beginPath(); ctx.moveTo(fx * 0.35, -124); ctx.quadraticCurveTo(fx * 1.35, -14, fx * 0.35, 96); ctx.stroke();
    });

    if (mode === 'freeze') {
      [-30, 30].forEach(ex => {
        ctx.beginPath(); ctx.arc(ex, -36, 20, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex, -32, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex, -36, 21, Math.PI, 0); ctx.closePath(); strokeFill(ctx, '#dc4c58', 4);
      });
      const yawn = 0.5 + 0.5 * Math.sin(t * 2.2);
      ctx.beginPath(); ctx.ellipse(0, 22, 22 + yawn * 16, 14 + yawn * 24, 0, 0, Math.PI * 2); strokeFill(ctx, '#450a0a', 5);
      ctx.beginPath(); ctx.roundRect(-72, 42, 144, 28, 14); strokeFill(ctx, '#f87171', 5);
    } else {
      [-32, 32].forEach(ex => {
        ctx.beginPath(); ctx.arc(ex, -38, 22, 0, Math.PI * 2); strokeFill(ctx, '#ffffff', 4);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + Math.sin(t * 2.4) * 5, -34, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444'; ctx.fillRect(ex - 23, -62, 46, 24);
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex - 23, -38); ctx.lineTo(ex + 23, -38); ctx.stroke();
      });
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-54, -66); ctx.lineTo(-12, -62); ctx.moveTo(12, -68); ctx.quadraticCurveTo(32, -84, 54, -68); ctx.stroke();

      const mo = Math.max(0, Math.min(1, mouthOpen));
      if (mo > 0.08) {
        ctx.beginPath(); ctx.ellipse(0, 14, 24 + mo * 10, 6 + mo * 22, 0, 0, Math.PI * 2); strokeFill(ctx, '#450a0a', 4);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-16, 10 - mo * 12, 32, 6);
      } else {
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-22, 12); ctx.quadraticCurveTo(0, 18, 24, 6); ctx.stroke();
      }

      ctx.save(); ctx.translate(0, 58);
      ctx.beginPath(); ctx.roundRect(-84, -18, 168, 34, 17); strokeFill(ctx, '#f87171', 6);
      ctx.beginPath(); ctx.roundRect(-72, -4, 144, 30, 15); strokeFill(ctx, '#ef4444', 6);
      ctx.beginPath(); ctx.roundRect(-62, -16, 36, 24, 10); strokeFill(ctx, '#fef3c7', 5);
      ctx.beginPath(); ctx.roundRect(26, -12, 36, 24, 10); strokeFill(ctx, '#fef3c7', 5);
      ctx.restore();
    }
    ctx.restore();
  }

  global.PiffPaffRigs = { drawMarombaRig, drawFrangoRig, drawPersonalRig, drawSecoRig, drawHeartRig, drawLumbarRig, drawBicepsRig };
})(typeof window !== 'undefined' ? window : globalThis);
