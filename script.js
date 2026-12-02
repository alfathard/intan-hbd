(function(){
  "use strict";

  /* ================= Dekorasi: hati & balon melayang ================= */
  const heartEmojis = ["💖","💗","💕","🌸","✨","💝","🌷"];
  const heartLayer = document.getElementById("heartLayer");
  function spawnHearts(n){
    for(let i=0;i<n;i++){
      const h = document.createElement("div");
      h.className = "heart";
      h.textContent = heartEmojis[Math.floor(Math.random()*heartEmojis.length)];
      h.style.left = Math.random()*100 + "vw";
      h.style.fontSize = (14 + Math.random()*24) + "px";
      h.style.animationDuration = (7 + Math.random()*9) + "s";
      h.style.animationDelay = (Math.random()*8) + "s";
      heartLayer.appendChild(h);
    }
  }
  spawnHearts(26);

  const balloonLayer = document.getElementById("balloonLayer");
  const balloonEmojis = ["🎈","🎈","🎈","🎉","🎊"];
  function spawnBalloons(n){
    for(let i=0;i<n;i++){
      const b = document.createElement("div");
      b.className = "balloon";
      b.textContent = balloonEmojis[Math.floor(Math.random()*balloonEmojis.length)];
      b.style.left = Math.random()*92 + "vw";
      b.style.fontSize = (26 + Math.random()*26) + "px";
      b.style.animationDuration = (9 + Math.random()*10) + "s";
      b.style.animationDelay = (Math.random()*10) + "s";
      balloonLayer.appendChild(b);
    }
  }
  spawnBalloons(10);

  /* ================= Confetti ================= */
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  let W, H;
  function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#ff5c8a","#ffcf5c","#ff8a3d","#ff2e6a","#7ee0ff","#b98cff","#ffffff"];
  let particles = [];
  function burst(amount, originX){
    const ox = originX!=null ? originX : W/2;
    for(let i=0;i<amount;i++){
      particles.push({
        x: ox + (Math.random()-0.5)*120,
        y: H*0.32 + (Math.random()-0.5)*60,
        vx: (Math.random()-0.5)*9,
        vy: -6 - Math.random()*7,
        size: 6 + Math.random()*8,
        color: colors[Math.floor(Math.random()*colors.length)],
        rot: Math.random()*Math.PI,
        vr: (Math.random()-0.5)*0.3,
        life: 120 + Math.random()*60
      });
    }
  }
  function tick(){
    ctx.clearRect(0,0,W,H);
    for(let i=particles.length-1;i>=0;i--){
      const p = particles[i];
      p.vy += 0.24;                 // gravitasi
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.995;
      p.rot += p.vr;
      p.life--;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
      ctx.restore();
      if(p.life<=0 || p.y > H+40) particles.splice(i,1);
    }
    requestAnimationFrame(tick);
  }
  tick();

  /* ================= Musik: "Happy Birthday" pakai Web Audio ================= */
  const musicBtn = document.getElementById("musicBtn");
  let audioCtx = null, musicTimer = null, playing = false;
  const NOTE = {
    G4:392.00, A4:440.00, B4:493.88, C5:523.25, D5:587.33,
    E5:659.25, F5:698.46, G5:783.99
  };
  // melodi + durasi (detik)
  const melody = [
    ["G4",.35],["G4",.2],["A4",.5],["G4",.5],["C5",.5],["B4",.85],
    ["G4",.35],["G4",.2],["A4",.5],["G4",.5],["D5",.5],["C5",.85],
    ["G4",.35],["G4",.2],["G5",.5],["E5",.5],["C5",.5],["B4",.5],["A4",.85],
    ["F5",.35],["F5",.2],["E5",.5],["C5",.5],["D5",.5],["C5",1.0]
  ];
  function playMelody(){
    const t0 = audioCtx.currentTime + 0.08;
    let t = t0;
    melody.forEach(function(n){
      const f = NOTE[n[0]], d = n[1];
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t+0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t+d*0.95);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(t); osc.stop(t+d);
      t += d;
    });
    return (t - t0) * 1000;
  }
  function startMusic(){
    if(!audioCtx){
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if(audioCtx.state === "suspended") audioCtx.resume();
    playing = true;
    musicBtn.classList.add("playing");
    musicBtn.textContent = "🔊";
    const dur = playMelody();
    musicTimer = setTimeout(function(){ if(playing) startMusic(); }, dur + 1200);
  }
  function stopMusic(){
    playing = false;
    clearTimeout(musicTimer);
    musicBtn.classList.remove("playing");
    musicBtn.textContent = "🎵";
    if(audioCtx) audioCtx.suspend();
  }
  musicBtn.addEventListener("click", function(){ playing ? stopMusic() : startMusic(); });

  /* ================= Scene switching ================= */
  const introScene = document.getElementById("scene-intro");
  const mainScene = document.getElementById("scene-main");
  const openBtn = document.getElementById("openBtn");
  const giftBox = document.getElementById("giftBox");

  function openSurprise(){
    introScene.classList.remove("active");
    mainScene.classList.add("active");
    window.scrollTo({top:0, behavior:"smooth"});
    burst(160);
    setTimeout(function(){ burst(120, W*0.25); }, 250);
    setTimeout(function(){ burst(120, W*0.75); }, 450);
    startTypewriter();
    if(!playing) startMusic();
  }
  openBtn.addEventListener("click", openSurprise);
  giftBox.addEventListener("click", openSurprise);

  /* ================= Typewriter pesan ================= */
  const lines = [
    "Ga mampu berkata-kata aku ntankhxx",
    "Semoga yang baik baik, sehat, pinter, cerdas, bersinergi",
    "Semoga mimpimu tercapai",
    "HBD pokok e"
  ];
  const typeEl = document.getElementById("typewriter");
  function startTypewriter(){
    let li = 0, ci = 0;
    const cursor = '<span class="cursor"></span>';
    function step(){
      if(li >= lines.length){
        typeEl.innerHTML = lines.map(function(l){ return l; }).join("<br/><br/>") + cursor;
        return;
      }
      const txt = lines.slice(0, li).join("<br/><br/>") +
        (li>0 ? "<br/><br/>" : "") + lines[li].slice(0, ci);
      typeEl.innerHTML = txt + cursor;
      if(ci < lines[li].length){
        ci++;
        setTimeout(step, 38);
      } else {
        li++; ci = 0;
        setTimeout(step, 900);
      }
    }
    step();
  }

  /* ================= Tiup lilin ================= */
  const blowBtn = document.getElementById("blowBtn");
  const cakeHint = document.getElementById("cakeHint");
  const finalMsg = document.getElementById("finalMsg");
  let blown = false;
  blowBtn.addEventListener("click", function(){
    if(blown) return;
    blown = true;
    const flames = document.querySelectorAll(".flame");
    flames.forEach(function(f, i){
      setTimeout(function(){ f.classList.add("out"); }, i*180);
    });
    setTimeout(function(){
      burst(220);
      cakeHint.textContent = "Semoga semua harapanmu terkabul, Intankgx!";
      finalMsg.classList.add("show");
      finalMsg.scrollIntoView({behavior:"smooth", block:"center"});
    }, flames.length*180 + 200);
  });

  /* ================= Tombol lucu: "Enggak" yang kabur ================= */
  const dodgeBtn = document.getElementById("dodgeBtn");
  function dodge(){
    const x = (Math.random()-0.5)*160;   // -80..80
    const y = (Math.random()-0.5)*100;   // -50..50
    dodgeBtn.style.transform = "translate(" + x + "px," + y + "px)";
    dodgeBtn.textContent = ["Eitss 😝","Tidak Bisaa","Ora iso dipencet iki","ORAA ISOOO"][Math.floor(Math.random()*4)];
  }
  dodgeBtn.addEventListener("mouseover", dodge);
  dodgeBtn.addEventListener("click", function(e){ e.preventDefault(); dodge(); });

  /* ================= Tombol sayang (counter) ================= */
  const loveBtn = document.getElementById("loveBtn");
  const counter = document.getElementById("counter");
  let loveCount = 0;
  const loveTexts = [
    "LOP YU TU",
    "Kembang desa gampingan",
    "Maap yah cuma bisa ngasi ginian"
  ];
  loveBtn.addEventListener("click", function(){
    loveCount++;
    burst(40, W/2);
    let msg;
    if(loveCount <= 3){
      msg = loveTexts[loveCount-1];
    } else {
      msg = loveTexts[3].replace("{n}", loveCount) + " (wes dipencet " + loveCount + "x 😆)";
    }
    counter.textContent = "😛😛😹 " + msg;
  });
})();
