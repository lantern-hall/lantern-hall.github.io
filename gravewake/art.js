/* GRAVEWAKE art baker · original procedural sprites and surfaces · Lantern Hall */
window.GraveArt = (() => {
  const TAU = Math.PI * 2;
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  function canvas(w,h){
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    return [c, c.getContext('2d')];
  }
  function noiseFill(g, w, h, amp, seed, hash2){
    const img=g.getImageData(0,0,w,h), d=img.data;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const n=hash2(x,y,seed), i=(y*w+x)*4;
      const k=(n-0.5)*amp;
      d[i]=clamp(d[i]+k,0,255); d[i+1]=clamp(d[i+1]+k*0.9,0,255); d[i+2]=clamp(d[i+2]+k*0.72,0,255);
    }
    g.putImageData(img,0,0);
  }
  function wrap(g, size, fn){
    for(let oy=-1; oy<=1; oy++) for(let ox=-1; ox<=1; ox++){
      g.save(); g.translate(ox*size, oy*size); fn(); g.restore();
    }
  }

  const TEX_BASE = {
    grass:['#1a2416','#24301c'], dirt:['#2a2218','#34281c'], path:['#3c3226','#4a3c2c'],
    water:['#0c1418','#142028'], floor:['#4a403c','#564a46'], swamp:['#16241c','#1e2e24'],
    bone:['#3a3226','#463c2c'], ruin:['#2c282a','#383234'], cobble:['#4a443c','#565048'],
    ash:['#2c2822','#38322a'], grave:['#22261e','#2c3228'], wall:['#2a2420','#342c26']
  };

  function makeTex(kind, hash2){
    const S=256, [c,g]=canvas(S,S);
    const pal=TEX_BASE[kind]||TEX_BASE.grass;
    g.fillStyle=pal[0]; g.fillRect(0,0,S,S);
    noiseFill(g,S,S, kind==='water'?18:36, kind.length*31+7, hash2);

    if(kind==='floor'||kind==='ruin'||kind==='cobble'||kind==='path'||kind==='wall'){
      const cell = kind==='cobble'||kind==='path' ? 28 : 36;
      wrap(g, S, ()=>{
        for(let row=-1; row<S/cell+2; row++){
          for(let col=-1; col<S/cell+2; col++){
            const jx=(hash2(col,row,kind.length)-0.5)*8;
            const jy=(hash2(col,row,kind.length+3)-0.5)*6;
            const x=col*cell + ((row&1)?cell*0.45:0) + jx;
            const y=row*cell*0.72 + jy;
            const w=cell*(0.72+hash2(col,row,9)*0.28);
            const h=cell*(0.42+hash2(col,row,4)*0.18);
            const shade=hash2(col+3,row+5,kind.length);
            const r=58+shade*46, gg=50+shade*38, b=44+shade*30;
            g.fillStyle='rgb('+r+','+gg+','+b+')';
            g.beginPath();
            g.moveTo(x, y+h*0.45);
            g.lineTo(x+w*0.18, y);
            g.lineTo(x+w*0.82, y+h*0.08);
            g.lineTo(x+w, y+h*0.5);
            g.lineTo(x+w*0.7, y+h);
            g.lineTo(x+w*0.12, y+h*0.88);
            g.closePath(); g.fill();
            g.strokeStyle='rgba(12,8,6,.55)'; g.lineWidth=1.2; g.stroke();
            g.strokeStyle='rgba(230,210,170,.08)';
            g.beginPath(); g.moveTo(x+w*0.2, y+2); g.lineTo(x+w*0.7, y+h*0.12); g.stroke();
            if(hash2(col,row,21)>0.78){
              g.strokeStyle='rgba(0,0,0,.4)'; g.lineWidth=1;
              g.beginPath(); g.moveTo(x+w*0.3, y+h*0.3); g.lineTo(x+w*0.55, y+h*0.62); g.stroke();
            }
          }
        }
      });
      wrap(g, S, ()=>{
        for(let i=0;i<7;i++){
          if(hash2(i, kind.length, 2)<0.45) continue;
          const x=hash2(i,1,8)*S, y=hash2(i,2,9)*S;
          g.fillStyle= hash2(i,3,4)>0.5 ? 'rgba(62,84,36,.22)' : 'rgba(78,16,14,.2)';
          g.beginPath(); g.ellipse(x,y, 16+hash2(i,4,1)*18, 6+hash2(i,5,2)*6, hash2(i,6,3), 0, TAU); g.fill();
        }
      });
    }
    if(kind==='grass'||kind==='grave'||kind==='dirt'){
      wrap(g, S, ()=>{
        for(let i=0;i<90;i++){
          const x=hash2(i, kind.length, 3)*S, y=hash2(i, kind.length, 8)*S;
          g.strokeStyle= hash2(i,2,1)>0.5 ? 'rgba(86,108,46,.45)' : 'rgba(28,38,20,.5)';
          g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+1.4,y-8,x+2.6,y-13); g.stroke();
        }
        if(kind==='grave'){
          g.fillStyle='rgba(70,22,18,.18)';
          g.beginPath(); g.ellipse(80,90,28,10,0.3,0,TAU); g.fill();
          g.beginPath(); g.ellipse(180,170,22,8,-0.2,0,TAU); g.fill();
        }
      });
    }
    if(kind==='swamp'){
      wrap(g, S, ()=>{
        g.fillStyle='rgba(12,28,20,.35)';
        g.beginPath(); g.ellipse(70,80,40,16,0.2,0,TAU); g.fill();
        g.beginPath(); g.ellipse(180,160,36,14,-0.3,0,TAU); g.fill();
        for(let i=0;i<18;i++){
          g.fillStyle='rgba(48,78,40,.4)';
          g.fillRect(hash2(i,1,2)*S, hash2(i,2,3)*S, 2, 10);
        }
      });
    }
    if(kind==='water'){
      wrap(g, S, ()=>{
        g.strokeStyle='rgba(140,170,176,.16)'; g.lineWidth=1.4;
        for(let i=0;i<6;i++){
          const y=20+i*40;
          g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(64,y-8,128,y); g.quadraticCurveTo(192,y+8,256,y); g.stroke();
        }
        g.fillStyle='rgba(190,210,200,.05)';
        g.beginPath(); g.ellipse(90,70,40,10,0,0,TAU); g.fill();
      });
    }
    if(kind==='bone'||kind==='ash'){
      wrap(g, S, ()=>{
        for(let i=0;i<10;i++){
          const x=hash2(i,1,5)*S, y=hash2(i,2,6)*S;
          g.strokeStyle='rgba(206,192,160,.35)'; g.lineWidth=2; g.lineCap='round';
          g.beginPath(); g.moveTo(x,y); g.lineTo(x+16,y-4); g.stroke();
          g.fillStyle='rgba(220,208,176,.3)'; g.beginPath(); g.arc(x+20,y-2,3,0,TAU); g.fill();
        }
      });
    }
    return c;
  }

  function makeWall(dungeon, v, hash2){
    const [c,g]=canvas(168,132);
    const h=dungeon?52:42;
    const left=dungeon?'#4a3c32':'#4a4036';
    const right=dungeon?'#6e5a48':'#685646';
    const top=dungeon?'#86705c':'#7e6a56';
    g.fillStyle='rgba(0,0,0,.35)';
    g.beginPath(); g.ellipse(84, 118, 62, 10, 0, 0, TAU); g.fill();

    const face=(pts, col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.closePath(); g.fill(); };
    face([10,62, 84,98, 84,98-h, 10,62-h], left);
    face([158,62, 84,98, 84,98-h, 158,62-h], right);
    face([84,62-h-16, 158,62-h+20, 84,98-h+16, 10,62-h+20], top);

    // individual bricks
    const brick=(x,y,w,hh,col)=>{
      g.fillStyle=col; g.fillRect(x,y,w,hh);
      g.fillStyle='rgba(255,220,180,.07)'; g.fillRect(x,y,w,1.4);
      g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(x,y+hh-1.4,w,1.4);
    };
    g.save();
    g.beginPath(); g.moveTo(10,62); g.lineTo(84,98); g.lineTo(84,98-h); g.lineTo(10,62-h); g.closePath(); g.clip();
    for(let row=0; row<6; row++){
      for(let col=0; col<5; col++){
        const shade=hash2(col+v, row, 4);
        brick(12+col*15+((row+v)&1)*6, 62-h+4+row*8, 13, 6.4, shade>0.5?'#5a483c':'#4a3c32');
      }
    }
    g.restore();
    g.save();
    g.beginPath(); g.moveTo(158,62); g.lineTo(84,98); g.lineTo(84,98-h); g.lineTo(158,62-h); g.closePath(); g.clip();
    for(let row=0; row<6; row++){
      for(let col=0; col<5; col++){
        const shade=hash2(col+v, row, 9);
        brick(88+col*14+((row+v)&1)*5, 62-h+6+row*8, 12, 6.4, shade>0.45?'#7a6452':'#685444');
      }
    }
    g.restore();
    // top stones
    g.save();
    g.beginPath(); g.moveTo(84,62-h-16); g.lineTo(158,62-h+20); g.lineTo(84,98-h+16); g.lineTo(10,62-h+20); g.closePath(); g.clip();
    for(let i=0;i<8;i++){
      const x=28+hash2(i,v,2)*100, y=28-h+hash2(i,v,6)*28;
      g.fillStyle= hash2(i,v,3)>0.5 ? 'rgba(90,74,60,.55)' : 'rgba(40,32,26,.4)';
      g.beginPath(); g.ellipse(x,y, 10, 4, 0.4, 0, TAU); g.fill();
    }
    if(hash2(v,1,3)>0.4){
      g.strokeStyle='rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(60, 40-h); g.lineTo(78, 52-h); g.lineTo(70, 60-h); g.stroke();
    }
    g.restore();

    // moss, chips, blood
    for(let i=0;i<14;i++){
      const x=18+hash2(i,v,3)*124, y=36+hash2(i,v,8)*52;
      g.fillStyle= hash2(i,v,2)>0.62 ? 'rgba(68,92,40,.28)' : 'rgba(0,0,0,.2)';
      g.fillRect(x,y, 3+hash2(i,v,5)*6, 2);
    }
    if(dungeon && hash2(v,4,1)>0.45){
      g.fillStyle='rgba(70,12,12,.28)';
      g.beginPath(); g.ellipse(50, 70, 8, 14, 0.2, 0, TAU); g.fill();
    }
    // ambient occlusion at the foot
    const ao=g.createLinearGradient(0,78,0,112);
    ao.addColorStop(0,'rgba(0,0,0,0)'); ao.addColorStop(1,'rgba(0,0,0,.55)');
    g.fillStyle=ao; g.fillRect(8,76,152,40);
    // rim
    g.strokeStyle='rgba(230,200,150,.16)'; g.lineWidth=1.4;
    g.beginPath(); g.moveTo(84,62-h-16); g.lineTo(158,62-h+20); g.stroke();
    g.strokeStyle='rgba(0,0,0,.35)';
    g.beginPath(); g.moveTo(10,62); g.lineTo(84,98); g.lineTo(158,62); g.stroke();
    return c;
  }

  function limb(g, x1,y1, x2,y2, w, col, hi){
    g.strokeStyle='#0c0a08'; g.lineWidth=w+2.2; g.lineCap='round';
    g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
    g.strokeStyle=col; g.lineWidth=w;
    g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
    g.strokeStyle=hi; g.lineWidth=Math.max(1.4, w*0.32);
    g.beginPath(); g.moveTo(x1-1.2,y1-0.4); g.lineTo(x2-1.2,y2-0.4); g.stroke();
  }
  function eye(g,x,y,col,s){
    g.fillStyle=col; g.beginPath(); g.arc(x,y,s||2.4,0,TAU); g.fill();
    g.fillStyle='rgba(255,255,230,.75)'; g.fillRect(x-0.6,y-0.8,1.1,1.1);
  }
  function shadow(g, rx){
    g.fillStyle='rgba(0,0,0,.48)'; g.beginPath(); g.ellipse(0, 10, rx, 8, 0, 0, TAU); g.fill();
  }

  function makeSprite(kind, face, pose){
    const [c,g]=canvas(240,300);
    g.translate(120, 268);
    g.scale(face, 1);
    const leg=pose.leg||0, arm=pose.arm||0, lean=pose.lean||0;
    if(pose.death){ g.rotate(1.25); g.translate(18, 8); g.globalAlpha=0.9; }
    else if(pose.hit){ g.translate(-8, 2); g.rotate(-0.12); }
    else g.rotate(lean*0.07);

    if(kind==='necro'){
      shadow(g, 34);
      const sway=leg*4;
      // back cloak
      const cloak=g.createLinearGradient(-40,-150, 46, 16);
      cloak.addColorStop(0,'#3c2a48'); cloak.addColorStop(0.4,'#1a1222'); cloak.addColorStop(1,'#08060c');
      g.fillStyle=cloak;
      g.beginPath();
      g.moveTo(-36+sway, 8);
      g.quadraticCurveTo(-52, -50, -24, -128);
      g.quadraticCurveTo(-4, -156, 18, -126);
      g.quadraticCurveTo(50, -46, 34-sway, 10);
      g.quadraticCurveTo(10, -10, -8, 4);
      g.closePath(); g.fill();
      g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=2; g.stroke();
      // folds
      g.strokeStyle='rgba(90,70,110,.22)'; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(-16,-110); g.quadraticCurveTo(-28,-50,-18,0); g.stroke();
      g.beginPath(); g.moveTo(8,-108); g.quadraticCurveTo(22,-48,16,2); g.stroke();
      // robe
      const robe=g.createLinearGradient(-18,-120, 22, 4);
      robe.addColorStop(0,'#2c2236'); robe.addColorStop(1,'#100c16');
      g.fillStyle=robe;
      g.beginPath(); g.moveTo(-18,2); g.quadraticCurveTo(-22,-56,-12,-118); g.lineTo(14,-116); g.quadraticCurveTo(22,-50,16,2); g.fill();
      // legs and boots
      g.fillStyle='#161218';
      g.fillRect(-14+leg*5, -10, 10, 20); g.fillRect(4-leg*5, -10, 10, 20);
      g.fillStyle='#2c2218';
      g.fillRect(-16+leg*5, 6, 13, 6); g.fillRect(3-leg*5, 6, 13, 6);
      // belt
      g.fillStyle='#7a6034'; g.fillRect(-16,-48, 32, 6);
      g.fillStyle='#c8a060'; g.fillRect(-3,-49, 7, 8);
      g.fillStyle='#3a2818'; g.fillRect(-18,-46, 9, 12); g.fillRect(10,-46, 9, 12);
      // arms
      const cast=pose.cast?1:0;
      limb(g, -14,-96, -28-arm*8, -58+arm*10, 8, '#241c2c', '#4a3c54');
      limb(g, 14,-94, 30+arm*10, -70-arm*16-cast*18, 8, '#241c2c', '#4a3c54');
      g.fillStyle='#d2bea4';
      g.beginPath(); g.arc(-28-arm*8, -56+arm*10, 5, 0, TAU); g.arc(32+arm*10, -72-arm*16-cast*18, 5, 0, TAU); g.fill();
      // hood
      g.fillStyle='#0e0a12';
      g.beginPath(); g.moveTo(-22,-118); g.quadraticCurveTo(-6,-168, 8,-162); g.quadraticCurveTo(26,-150, 24,-116); g.lineTo(16,-100); g.quadraticCurveTo(0,-128, -16,-100); g.fill();
      g.fillStyle='#07060a'; g.beginPath(); g.ellipse(2,-118, 13, 15, 0, 0, TAU); g.fill();
      eye(g, -3,-120, '#b8ffb0', 2.3); eye(g, 7,-120, '#b8ffb0', 2.3);
      // staff
      g.strokeStyle='#1a120c'; g.lineWidth=5; g.lineCap='round';
      g.beginPath(); g.moveTo(34, 6); g.lineTo(42, -148); g.stroke();
      g.strokeStyle='#6a5234'; g.lineWidth=3;
      g.beginPath(); g.moveTo(34, 4); g.lineTo(42, -146); g.stroke();
      g.strokeStyle='#a88858'; g.lineWidth=1.2;
      g.beginPath(); g.moveTo(35, 2); g.lineTo(43, -144); g.stroke();
      g.fillStyle='#e4d8bc'; g.beginPath(); g.arc(43,-156, 9, 0, TAU); g.fill();
      g.fillStyle='#2a2218'; g.fillRect(38,-159, 4, 4); g.fillRect(46,-159, 4, 4); g.fillRect(41,-150, 6, 2);
      const flame=g.createRadialGradient(43,-168, 1, 43,-168, 22);
      flame.addColorStop(0,'rgba(210,255,170,.95)'); flame.addColorStop(0.35,'rgba(80,190,70,.5)'); flame.addColorStop(1,'rgba(20,50,16,0)');
      g.fillStyle=flame; g.beginPath(); g.arc(43,-168, 22, 0, TAU); g.fill();
      // charm
      g.fillStyle='#d8ccb0'; g.beginPath(); g.arc(-2,-64, 3.4, 0, TAU); g.fill();
      g.fillStyle='#2a2418'; g.fillRect(-3.4,-65, 1.4, 1.4); g.fillRect(-0.6,-65, 1.4, 1.4);
    } else if(kind==='skeleton'||kind==='archer'||kind==='boneknight'){
      shadow(g, 30);
      const bone=kind==='boneknight'?'#c2b89a':'#d4c8aa';
      const dark='#7a6e56';
      limb(g, -10,-6, -16+leg*7, -48, 7, bone, '#efe6cc');
      limb(g, 10,-6, 16-leg*7, -48, 7, bone, '#efe6cc');
      g.fillStyle=dark;
      g.beginPath(); g.ellipse(-16+leg*7, -2, 8, 3.4, 0.1, 0, TAU); g.ellipse(16-leg*7, -2, 8, 3.4, -0.1, 0, TAU); g.fill();
      // pelvis
      g.fillStyle=bone; g.beginPath(); g.ellipse(0,-52, 15, 8, 0, 0, TAU); g.fill();
      g.strokeStyle='#1a140e'; g.lineWidth=1.5; g.stroke();
      limb(g, 0,-56, 0,-104, 6, bone, '#f0e6cc');
      // ribcage volume
      const ribs=g.createRadialGradient(-4,-86, 4, 0,-82, 24);
      ribs.addColorStop(0,'#efe4c8'); ribs.addColorStop(1,'#9a8c70');
      g.fillStyle=ribs; g.beginPath(); g.ellipse(0,-84, 20, 24, 0, 0, TAU); g.fill();
      g.strokeStyle='#2a2218'; g.lineWidth=1.6;
      for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(-15,-96+i*7); g.quadraticCurveTo(0,-90+i*7, 15,-96+i*7); g.stroke(); }
      g.strokeStyle='#1a140e'; g.beginPath(); g.ellipse(0,-84, 20, 24, 0, 0, TAU); g.stroke();
      limb(g, -18,-98, -34-arm*6, -62+arm*12, 6, bone, '#efe6cc');
      limb(g, 18,-98, 36+arm*12, -68-arm*20, 6, bone, '#efe6cc');
      // skull
      g.fillStyle=bone; g.beginPath(); g.ellipse(0,-124, 16, 18, 0, 0, TAU); g.fill();
      g.strokeStyle='#1a140e'; g.lineWidth=2; g.stroke();
      g.fillStyle='#b7ab8c'; g.beginPath(); g.ellipse(1,-114, 10, 7, 0, 0, TAU); g.fill();
      g.fillStyle='#120e0a';
      g.beginPath(); g.ellipse(-6,-126, 4.2, 5, 0, 0, TAU); g.ellipse(7,-126, 4.2, 5, 0, 0, TAU); g.fill();
      eye(g, -6,-126, '#9dff8a', 1.6); eye(g, 7,-126, '#9dff8a', 1.6);
      g.fillStyle='#2a2218'; g.beginPath(); g.moveTo(-2,-118); g.lineTo(3,-118); g.lineTo(0.5,-113); g.fill();
      g.strokeStyle=dark; g.beginPath(); g.moveTo(-7,-110); g.lineTo(8,-110); g.stroke();
      if(kind==='archer'){
        g.strokeStyle='#5a4028'; g.lineWidth=3;
        g.beginPath(); g.arc(40, -78, 28, -1.4, 1.4); g.stroke();
        g.strokeStyle='#e4dcc4'; g.lineWidth=1.3;
        g.beginPath(); g.moveTo(40, -106); g.lineTo(40, -50); g.stroke();
        g.fillStyle='#3a2c1c'; g.fillRect(-12, -64, 24, 12);
        g.fillStyle='#6a4a28'; g.fillRect(28, -70, 4, 22);
      } else {
        g.save(); g.translate(38+arm*10, -70-arm*22); g.rotate(-0.85-arm*0.55);
        g.fillStyle='#1a140e'; g.fillRect(-3.4,-40, 7, 52);
        g.fillStyle='#9a9080'; g.fillRect(-2.2,-42, 4.4, 48);
        g.fillStyle='#d8d0bc'; g.fillRect(-0.6,-40, 1.6, 36);
        g.fillStyle='#5a4030'; g.fillRect(-8, 8, 16, 5);
        g.restore();
        g.fillStyle='#3a3024'; g.fillRect(-14, -68, 28, 14);
        g.fillStyle='#6a5430'; g.fillRect(-14, -62, 28, 3);
      }
      if(kind==='boneknight'){
        g.fillStyle='#3e3c38';
        g.beginPath(); g.moveTo(-18,-136); g.lineTo(0,-158); g.lineTo(18,-136); g.lineTo(14,-116); g.lineTo(-14,-116); g.fill();
        g.fillStyle='#2a2826'; g.fillRect(-22,-100, 44, 18);
        g.fillStyle='#8a3030'; g.fillRect(-5,-146, 10, 5);
        g.fillStyle='#55524c'; g.beginPath(); g.ellipse(-28,-78, 10, 14, 0.25, 0, TAU); g.fill();
        g.strokeStyle='rgba(220,200,160,.2)'; g.strokeRect(-20,-98, 40, 14);
      } else {
        g.fillStyle='rgba(72,56,40,.9)';
        g.beginPath(); g.moveTo(-14,-64); g.lineTo(14,-64); g.lineTo(12,-40); g.lineTo(-10,-42); g.fill();
        g.fillStyle='rgba(40,28,20,.7)'; g.fillRect(-8,-58, 6, 16);
      }
    } else if(kind==='ghoul'||kind==='hag'||kind==='drowned'){
      shadow(g, 32);
      const flesh=kind==='drowned'?'#2c4a46':kind==='hag'?'#3c522c':'#4a5c32';
      const hi=kind==='drowned'?'#4e7268':'#6e8248';
      const body=g.createRadialGradient(-6,-40, 4, 2,-34, 28);
      body.addColorStop(0, hi); body.addColorStop(1, flesh);
      g.fillStyle=body; g.beginPath(); g.ellipse(2,-36, 26, 22, -0.28, 0, TAU); g.fill();
      g.strokeStyle='#0c0a08'; g.lineWidth=2; g.stroke();
      g.fillStyle=flesh; g.beginPath(); g.ellipse(10,-78, 16, 14, 0.28, 0, TAU); g.fill(); g.stroke();
      g.fillStyle='#120e0a'; g.beginPath(); g.ellipse(5,-80, 3.4, 4, 0, 0, TAU); g.ellipse(16,-78, 3.4, 4, 0, 0, TAU); g.fill();
      eye(g, 5,-80, '#d6f070', 1.5); eye(g, 16,-78, '#d6f070', 1.5);
      g.fillStyle='#6a1814'; g.beginPath(); g.moveTo(6,-68); g.lineTo(20,-66); g.lineTo(12,-60); g.fill();
      limb(g, -12,-44, -36, -18+leg*5, 8, flesh, hi);
      limb(g, 16,-42, 38, -16-leg*5, 8, flesh, hi);
      g.strokeStyle='#e4dcc4'; g.lineWidth=1.8;
      g.beginPath(); g.moveTo(-36,-18); g.lineTo(-44,-8); g.moveTo(-33,-16); g.lineTo(-38,-6); g.stroke();
      g.beginPath(); g.moveTo(38,-16); g.lineTo(46,-6); g.moveTo(35,-14); g.lineTo(40,-4); g.stroke();
      limb(g, -8,-18, -14+leg*5, 4, 8, flesh, hi);
      limb(g, 10,-18, 16-leg*5, 4, 8, flesh, hi);
      if(kind==='hag'){
        g.fillStyle='#16120e';
        g.beginPath(); g.moveTo(-8,-88); g.quadraticCurveTo(10,-124, 28,-82); g.lineTo(18,-70); g.fill();
        g.strokeStyle='#3a3020'; g.beginPath(); g.moveTo(24,-40); g.lineTo(34,-8); g.stroke();
      }
      if(kind==='drowned'){
        g.fillStyle='rgba(30,70,64,.4)'; g.beginPath(); g.ellipse(0,-24, 22, 10, 0, 0, TAU); g.fill();
      }
      // wounds
      g.fillStyle='rgba(80,16,14,.45)'; g.beginPath(); g.ellipse(-4,-40, 6, 3, 0.4, 0, TAU); g.fill();
    } else if(kind==='wraith'||kind==='wraithling'){
      shadow(g, 22);
      g.globalAlpha=0.9;
      const col=kind==='wraith'?'#8aa4b8':'#6e8898';
      const grd=g.createLinearGradient(0,-168, 0, 12);
      grd.addColorStop(0, col); grd.addColorStop(0.55,'rgba(36,52,66,.72)'); grd.addColorStop(1,'rgba(8,12,16,0)');
      g.fillStyle=grd;
      g.beginPath();
      g.moveTo(0,-162);
      g.quadraticCurveTo(34,-96, 26,-10);
      g.quadraticCurveTo(10,-32, 0,-8);
      g.quadraticCurveTo(-12,-32, -26,-10);
      g.quadraticCurveTo(-34,-96, 0,-162);
      g.fill();
      g.fillStyle='#0a1014'; g.beginPath(); g.ellipse(0,-124, 12, 15, 0, 0, TAU); g.fill();
      eye(g, -5,-126, '#d8f0ff', 2.2); eye(g, 6,-126, '#d8f0ff', 2.2);
      g.strokeStyle='rgba(180,210,230,.25)';
      g.beginPath(); g.moveTo(-16,-90); g.quadraticCurveTo(-8,-40,-14,-12); g.stroke();
      g.globalAlpha=1;
    } else if(kind==='golem'){
      shadow(g, 44);
      const stone=(x,y,rx,ry,col)=>{
        const grd=g.createRadialGradient(x-rx*0.3, y-ry*0.3, 2, x, y, rx);
        grd.addColorStop(0, col); grd.addColorStop(1, '#2a241c');
        g.fillStyle=grd; g.beginPath(); g.ellipse(x,y,rx,ry,0,0,TAU); g.fill();
        g.strokeStyle='#120e0a'; g.lineWidth=2; g.stroke();
      };
      stone(-16, -8, 16, 12, '#4a3c2c'); stone(16, -8, 16, 12, '#3e3428');
      stone(0, -52, 34, 30, '#5a4c3a');
      stone(-28, -78, 14, 22, '#4e4232'); stone(30, -74, 14, 24, '#463a2c');
      stone(2, -108, 24, 22, '#655644');
      g.fillStyle='#1a100c'; g.beginPath(); g.ellipse(-8,-110, 5, 4, 0, 0, TAU); g.ellipse(10,-110, 5, 4, 0, 0, TAU); g.fill();
      eye(g, -8,-110, '#ff5040', 2.2); eye(g, 10,-110, '#ff5040', 2.2);
      g.strokeStyle='rgba(120,200,90,.6)'; g.lineWidth=2.4;
      g.beginPath(); g.moveTo(-12,-96); g.lineTo(-4,-58); g.lineTo(12,-84); g.lineTo(6,-40); g.stroke();
      g.strokeStyle='rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(-8,-64); g.lineTo(6,-36); g.stroke();
      g.fillStyle='rgba(70,90,40,.32)'; g.beginPath(); g.ellipse(-10,-48, 10, 4, 0.2, 0, TAU); g.fill();
    } else if(kind==='boss'){
      shadow(g, 46);
      // cape
      const cape=g.createLinearGradient(-48,-160, 50, 16);
      cape.addColorStop(0,'#5a1814'); cape.addColorStop(0.5,'#2a0c0c'); cape.addColorStop(1,'#100606');
      g.fillStyle=cape;
      g.beginPath(); g.moveTo(-44, 10); g.quadraticCurveTo(-62,-50,-28,-140); g.lineTo(26,-136); g.quadraticCurveTo(58,-46, 42, 12); g.quadraticCurveTo(8,-8,-10, 6); g.fill();
      // armor
      const armor=g.createLinearGradient(-26,-130, 30, 6);
      armor.addColorStop(0,'#7a4034'); armor.addColorStop(0.45,'#3a1c18'); armor.addColorStop(1,'#1a0c0c');
      g.fillStyle=armor;
      g.beginPath(); g.moveTo(-26, 2); g.lineTo(-22,-118); g.lineTo(22,-116); g.lineTo(26, 2); g.fill();
      g.strokeStyle='#1a0c0a'; g.lineWidth=2; g.stroke();
      g.fillStyle='#2a1412'; g.fillRect(-24,-96, 48, 12);
      g.fillStyle='#c8a060'; g.fillRect(-10,-94, 20, 5);
      g.fillStyle='#4a2820'; g.fillRect(-22,-70, 44, 8);
      // legs
      g.fillStyle='#241210'; g.fillRect(-18+leg*4, -8, 14, 20); g.fillRect(4-leg*4, -8, 14, 20);
      g.fillStyle='#3a2018'; g.fillRect(-20+leg*4, 8, 16, 6); g.fillRect(3-leg*4, 8, 16, 6);
      limb(g, -20,-108, -40, -70+arm*8, 10, '#3a201c', '#6a3830');
      limb(g, 20,-106, 42+arm*8, -78-arm*16, 10, '#3a201c', '#6a3830');
      // helm
      g.fillStyle='#3a2420'; g.beginPath(); g.arc(0,-140, 18, 0, TAU); g.fill();
      g.fillStyle='#1a0c0c';
      g.beginPath(); g.moveTo(-26,-136); g.lineTo(-16,-176); g.lineTo(-4,-146); g.lineTo(8,-182); g.lineTo(18,-168); g.lineTo(26,-134); g.lineTo(16,-122); g.lineTo(-16,-122); g.fill();
      eye(g, -7,-142, '#ff4030', 2.8); eye(g, 8,-142, '#ff4030', 2.8);
      // greatsword
      g.save(); g.translate(44, -24); g.rotate(-0.42-arm*0.45);
      g.fillStyle='#1a140e'; g.fillRect(-5, -112, 10, 124);
      g.fillStyle='#b0a898'; g.fillRect(-3.2, -114, 6.4, 112);
      g.fillStyle='#e8e0d0'; g.fillRect(-1, -110, 2, 90);
      g.fillStyle='#6a4a28'; g.fillRect(-14, 8, 28, 7);
      g.fillStyle='#c8a060'; g.beginPath(); g.arc(0, 4, 4, 0, TAU); g.fill();
      g.restore();
      const aura=g.createRadialGradient(0,-90, 8, 0,-90, 64);
      aura.addColorStop(0,'rgba(170,30,22,.28)'); aura.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=aura; g.beginPath(); g.arc(0,-90, 64, 0, TAU); g.fill();
    } else if(kind==='npc'||kind==='marrow'||kind==='vendor'){
      shadow(g, 26);
      const robe=kind==='marrow'?'#2a2830':kind==='vendor'?'#4a3828':'#3e342c';
      const grd=g.createLinearGradient(-16,-90, 18, 4);
      grd.addColorStop(0, robe); grd.addColorStop(1,'#14100e');
      g.fillStyle=grd;
      g.beginPath(); g.moveTo(-18, 4); g.lineTo(-14,-88); g.lineTo(14,-88); g.lineTo(18, 4); g.fill();
      g.fillStyle='#d2bea4'; g.beginPath(); g.arc(0,-104, 13, 0, TAU); g.fill();
      g.fillStyle='#1a140e'; g.fillRect(-5,-106, 2.6, 2.6); g.fillRect(3,-106, 2.6, 2.6);
      g.fillStyle='#2a2018'; g.fillRect(-12,-4, 8, 12); g.fillRect(4,-4, 8, 12);
      if(kind==='marrow'){
        g.fillStyle='#141218';
        g.beginPath(); g.moveTo(-18,-98); g.quadraticCurveTo(0,-142, 18,-98); g.lineTo(14,-82); g.lineTo(-14,-82); g.fill();
        g.fillStyle='#8a7048'; g.fillRect(-2,-72, 4, 20);
        g.fillStyle='#e0c080'; g.beginPath(); g.arc(0,-54, 3.4, 0, TAU); g.fill();
      } else if(kind==='vendor'){
        g.fillStyle='#5a4030'; g.fillRect(-20,-90, 40, 10);
        g.fillStyle='#6a4a28'; g.fillRect(14,-64, 14, 22);
        g.fillStyle='#c8a060'; g.fillRect(17,-58, 8, 4);
      } else {
        g.fillStyle='#2a221c'; g.fillRect(-16,-122, 32, 12);
      }
    } else if(kind==='hound'||kind==='wolf'){
      shadow(g, 34);
      const fur=kind==='wolf'?'#3a3834':'#3e3028';
      const hi=kind==='wolf'?'#5a5852':'#5a4838';
      const body=g.createRadialGradient(-8,-34, 4, -4,-30, 34);
      body.addColorStop(0, hi); body.addColorStop(1, fur);
      g.fillStyle=body; g.beginPath(); g.ellipse(-4,-32, 34, 16, 0, 0, TAU); g.fill();
      g.fillStyle=fur; g.beginPath(); g.ellipse(28,-48, 14, 11, 0.15, 0, TAU); g.fill();
      g.fillStyle='#221810';
      g.beginPath(); g.moveTo(20,-58); g.lineTo(24,-74); g.lineTo(32,-56); g.fill();
      g.beginPath(); g.moveTo(32,-56); g.lineTo(40,-70); g.lineTo(42,-50); g.fill();
      g.fillStyle='#120c08'; g.beginPath(); g.arc(34,-50, 2, 0, TAU); g.fill();
      eye(g, 34,-50, '#e0c070', 1.3);
      g.fillStyle='#6a2020'; g.fillRect(38,-44, 8, 2.4);
      limb(g, -22,-18, -28+leg*4, 4, 6, fur, hi);
      limb(g, -8,-18, -4-leg*4, 4, 6, fur, hi);
      limb(g, 10,-18, 14+leg*4, 4, 6, fur, hi);
      g.fillStyle='#2a221c'; g.beginPath(); g.ellipse(-36,-30, 10, 5, -0.4, 0, TAU); g.fill();
    } else {
      shadow(g, 28);
      const col={ robber:'#4e3c2c', cultist:'#342848', inquisitor:'#5a4a32', paladin:'#4e5864' }[kind] || '#4a4038';
      const hi='#7a6854';
      const grd=g.createLinearGradient(-16,-96, 18, 4);
      grd.addColorStop(0, hi); grd.addColorStop(0.4, col); grd.addColorStop(1,'#16120e');
      g.fillStyle=grd;
      g.beginPath(); g.moveTo(-18, 4); g.lineTo(-14,-92); g.lineTo(14,-92); g.lineTo(18, 4); g.fill();
      g.strokeStyle='#0c0a08'; g.stroke();
      g.fillStyle='#d2bea4'; g.beginPath(); g.arc(0,-108, 14, 0, TAU); g.fill();
      g.fillStyle='#1a100c'; g.fillRect(-5,-110, 2.8, 2.8); g.fillRect(3,-110, 2.8, 2.8);
      limb(g, 14,-78, 34+arm*8, -48-arm*16, 7, col, hi);
      g.strokeStyle='#c8c0b0'; g.lineWidth=3;
      g.beginPath(); g.moveTo(32, -8); g.lineTo(42, -86); g.stroke();
      g.fillStyle='#2a2018'; g.fillRect(-13,-6, 9, 14); g.fillRect(4,-6, 9, 14);
      if(kind==='cultist'){
        g.fillStyle='#120e16';
        g.beginPath(); g.moveTo(-18,-102); g.quadraticCurveTo(0,-146, 18,-102); g.fill();
        eye(g, -4,-110, '#d090e8', 1.8); eye(g, 5,-110, '#d090e8', 1.8);
      }
      if(kind==='inquisitor'||kind==='paladin'){
        g.fillStyle=kind==='paladin'?'#7a8490':'#4a4030';
        g.fillRect(-16,-128, 32, 14);
        g.fillStyle='#2c2a28'; g.fillRect(-20,-86, 40, 16);
        g.fillStyle='#8a3030'; g.fillRect(-3,-124, 6, 5);
        g.fillStyle='#6a6458'; g.beginPath(); g.ellipse(-24,-78, 9, 13, 0.2, 0, TAU); g.fill();
      }
      if(kind==='robber'){
        g.fillStyle='#2a2018'; g.fillRect(-14,-122, 28, 10);
        g.fillStyle='#3a2a1c'; g.fillRect(-16,-94, 32, 10);
      }
    }
    g.globalAlpha=1;
    return c;
  }

  function makeProp(kind){
    if(kind==='tree'){
      const [c,g]=canvas(120,160);
      g.fillStyle='rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(60,150, 28, 8, 0, 0, TAU); g.fill();
      g.fillStyle='#1a120c'; g.fillRect(54, 92, 12, 58);
      g.fillStyle='#3a2818'; g.fillRect(57, 92, 4, 58);
      const canopy=(x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); g.ellipse(x,y,r,r*0.72,0,0,TAU); g.fill(); };
      canopy(60,78, 42, '#0c140c'); canopy(42,68, 26, '#142014'); canopy(80,66, 24, '#182418');
      canopy(60,50, 28, '#1a2816'); canopy(50,42, 16, '#243420');
      g.fillStyle='rgba(90,40,28,.3)'; g.beginPath(); g.ellipse(72,82, 10, 4, 0.3, 0, TAU); g.fill();
      return c;
    }
    if(kind==='grave'){
      const [c,g]=canvas(56,74);
      g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(28,68, 18, 5, 0, 0, TAU); g.fill();
      const stone=g.createLinearGradient(12,16, 44, 64);
      stone.addColorStop(0,'#6a6458'); stone.addColorStop(1,'#3a3630');
      g.fillStyle=stone; g.fillRect(12, 22, 32, 42);
      g.beginPath(); g.moveTo(12,22); g.quadraticCurveTo(28,4, 44,22); g.fill();
      g.fillStyle='#2a2824'; g.fillRect(26, 30, 4, 20); g.fillRect(19, 38, 18, 3);
      g.fillStyle='rgba(70,96,42,.35)'; g.fillRect(14, 56, 28, 6);
      g.strokeStyle='rgba(0,0,0,.35)'; g.strokeRect(12,22,32,42);
      g.strokeStyle='rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(18,28); g.lineTo(24,40); g.stroke();
      return c;
    }
    if(kind==='brazier'){
      const [c,g]=canvas(48,88);
      g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(24,82, 14, 4, 0, 0, TAU); g.fill();
      g.fillStyle='#2a221c'; g.fillRect(20, 36, 8, 44);
      g.fillStyle='#4a3828'; g.fillRect(16, 72, 16, 8);
      g.fillStyle='#5a4634'; g.beginPath(); g.moveTo(8, 38); g.lineTo(40, 38); g.lineTo(34, 26); g.lineTo(14, 26); g.fill();
      g.fillStyle='#3a2a20'; g.fillRect(12, 22, 24, 6);
      const flame=g.createRadialGradient(24, 14, 1, 24, 16, 18);
      flame.addColorStop(0,'#ffe8b0'); flame.addColorStop(0.3,'#f0a040'); flame.addColorStop(0.7,'#c04018'); flame.addColorStop(1,'rgba(60,12,6,0)');
      g.fillStyle=flame; g.beginPath(); g.ellipse(24, 14, 11, 18, 0, 0, TAU); g.fill();
      return c;
    }
    if(kind==='house'||kind==='chapel'){
      const chapel=kind==='chapel';
      const [c,g]=canvas(200,176);
      g.fillStyle='rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(100,162, 74, 12, 0, 0, TAU); g.fill();
      // left wall
      const left=g.createLinearGradient(28,50, 100, 140);
      left.addColorStop(0,'#4a3c30'); left.addColorStop(1,'#2a221c');
      g.fillStyle=left;
      g.beginPath(); g.moveTo(28, 104); g.lineTo(100, 140); g.lineTo(100, 78); g.lineTo(28, 46); g.fill();
      const right=g.createLinearGradient(100,78, 172, 140);
      right.addColorStop(0,'#5c4a3a'); right.addColorStop(1,'#3a2e24');
      g.fillStyle=right;
      g.beginPath(); g.moveTo(172, 104); g.lineTo(100, 140); g.lineTo(100, 78); g.lineTo(172, 46); g.fill();
      // timber and stone courses
      g.strokeStyle='rgba(0,0,0,.28)';
      for(let i=0;i<5;i++){
        g.beginPath(); g.moveTo(36, 58+i*12); g.lineTo(94, 86+i*12); g.stroke();
        g.beginPath(); g.moveTo(164, 58+i*12); g.lineTo(106, 86+i*12); g.stroke();
      }
      g.strokeStyle='rgba(20,14,10,.45)'; g.lineWidth=2;
      g.beginPath(); g.moveTo(48, 56); g.lineTo(48, 112); g.moveTo(70, 66); g.lineTo(70, 124); g.stroke();
      // roof
      g.fillStyle=chapel?'#3a2420':'#4e3224';
      g.beginPath(); g.moveTo(100, 6); g.lineTo(184, 46); g.lineTo(100, 84); g.lineTo(16, 46); g.fill();
      g.fillStyle=chapel?'#2a1614':'#3a241c';
      g.beginPath(); g.moveTo(100, 6); g.lineTo(184, 46); g.lineTo(100, 58); g.lineTo(16, 46); g.fill();
      g.strokeStyle='rgba(0,0,0,.25)';
      for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(40+i*8, 40); g.lineTo(100, 18+i*6); g.stroke(); }
      // door and windows
      g.fillStyle='#120c0a'; g.fillRect(88, 104, 24, 34);
      g.fillStyle='#6a4a28'; g.fillRect(90, 106, 20, 30);
      g.fillStyle='#c8a060'; g.beginPath(); g.arc(106, 122, 1.8, 0, TAU); g.fill();
      const win=(x,y)=>{
        g.fillStyle='#1a1008'; g.fillRect(x,y, 14, 16);
        g.fillStyle='#e0b060'; g.fillRect(x+2,y+2, 10, 12);
        g.fillStyle='rgba(255,220,140,.35)'; g.fillRect(x+3,y+3, 4, 8);
      };
      win(128, 78); win(52, 78);
      // chimney
      g.fillStyle='#3a3028'; g.fillRect(138, 18, 12, 28);
      g.fillStyle='rgba(180,180,170,.12)'; g.beginPath(); g.ellipse(144, 12, 8, 5, 0, 0, TAU); g.fill();
      if(chapel){
        g.fillStyle='#c8a060'; g.fillRect(96, 0, 8, 18); g.fillRect(90, 6, 20, 4);
        g.fillStyle='rgba(180,50,36,.7)'; g.beginPath(); g.arc(100, 34, 6, 0, TAU); g.fill();
      }
      return c;
    }
    if(kind==='well'){
      const [c,g]=canvas(76,68);
      g.fillStyle='#3e3830'; g.beginPath(); g.ellipse(38, 44, 26, 13, 0, 0, TAU); g.fill();
      g.fillStyle='#5a5044'; g.beginPath(); g.ellipse(38, 40, 26, 12, 0, 0, TAU); g.fill();
      g.fillStyle='#10100e'; g.beginPath(); g.ellipse(38, 38, 15, 7, 0, 0, TAU); g.fill();
      g.strokeStyle='#6a5438'; g.lineWidth=3;
      g.beginPath(); g.moveTo(16, 40); g.lineTo(16, 14); g.lineTo(60, 14); g.lineTo(60, 40); g.stroke();
      g.fillStyle='#4a3020'; g.fillRect(30, 8, 16, 8);
      g.fillStyle='#8a3030'; g.beginPath(); g.arc(38, 12, 3.5, 0, TAU); g.fill();
      return c;
    }
    if(kind==='chest'){
      const [c,g]=canvas(56,42);
      g.fillStyle='#3a2818'; g.fillRect(6, 14, 44, 24);
      g.fillStyle='#5c3e22'; g.fillRect(6, 8, 44, 10);
      g.fillStyle='#2a1c10'; g.fillRect(6, 22, 44, 3);
      g.fillStyle='#e0c070'; g.fillRect(24, 18, 8, 8);
      g.strokeStyle='#1a100c'; g.strokeRect(6, 8, 44, 30);
      return c;
    }
    if(kind==='way'){
      const [c,g]=canvas(60,100);
      g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(30, 92, 18, 5, 0, 0, TAU); g.fill();
      g.fillStyle='#3c3830'; g.fillRect(18, 26, 24, 64);
      g.fillStyle='#524c40'; g.beginPath(); g.moveTo(12, 28); g.lineTo(30, 4); g.lineTo(48, 28); g.fill();
      g.fillStyle='#8a3030'; g.beginPath(); g.arc(30, 46, 6, 0, TAU); g.fill();
      g.fillStyle='rgba(220,100,50,.4)'; g.beginPath(); g.arc(30, 46, 14, 0, TAU); g.fill();
      g.strokeStyle='rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(22, 36); g.lineTo(28, 70); g.stroke();
      return c;
    }
    if(kind==='door'){
      const [c,g]=canvas(76,92);
      g.fillStyle='#3a2c22'; g.fillRect(8, 8, 60, 78);
      g.fillStyle='#1a120e'; g.fillRect(16, 18, 44, 68);
      g.strokeStyle='#6a5438'; g.lineWidth=2; g.strokeRect(8, 8, 60, 78);
      g.fillStyle='#4a3424'; g.fillRect(20, 24, 16, 26); g.fillRect(40, 24, 16, 26);
      g.fillStyle='#c8a060'; g.beginPath(); g.arc(52, 56, 2.6, 0, TAU); g.fill();
      g.fillStyle='#2a2018'; g.fillRect(18, 54, 40, 4);
      return c;
    }
    if(kind==='stair'){
      const [c,g]=canvas(76,56);
      g.fillStyle='#2a2420'; g.fillRect(8, 34, 60, 14);
      g.fillStyle='#3a322c'; g.fillRect(16, 24, 44, 12);
      g.fillStyle='#4a4038'; g.fillRect(24, 14, 28, 12);
      g.fillStyle='#100c0a'; g.fillRect(28, 16, 20, 28);
      g.fillStyle='rgba(200,170,120,.08)'; g.fillRect(10, 34, 56, 2);
      return c;
    }
    if(kind==='pillar'){
      const [c,g]=canvas(48,116);
      g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(24, 108, 16, 5, 0, 0, TAU); g.fill();
      const shaft=g.createLinearGradient(10,0, 38, 0);
      shaft.addColorStop(0,'#2a2622'); shaft.addColorStop(0.45,'#4a443c'); shaft.addColorStop(1,'#2e2a26');
      g.fillStyle=shaft; g.fillRect(12, 18, 24, 84);
      g.fillStyle='#524c44'; g.fillRect(6, 10, 36, 10); g.fillRect(6, 98, 36, 10);
      g.strokeStyle='rgba(0,0,0,.28)';
      for(let i=0;i<6;i++){ g.beginPath(); g.moveTo(16, 24+i*12); g.lineTo(16, 34+i*12); g.moveTo(32, 24+i*12); g.lineTo(32, 34+i*12); g.stroke(); }
      g.fillStyle='rgba(80,100,46,.28)'; g.fillRect(14, 86, 20, 8);
      return c;
    }
    if(kind==='rubble'){
      const [c,g]=canvas(56,32);
      g.fillStyle='#3a342e'; g.beginPath(); g.moveTo(6,24); g.lineTo(18,8); g.lineTo(32,16); g.lineTo(24,26); g.fill();
      g.fillStyle='#524a40'; g.beginPath(); g.moveTo(26,20); g.lineTo(38,10); g.lineTo(50,22); g.lineTo(34,28); g.fill();
      g.fillStyle='#2a2622'; g.fillRect(16,20, 12, 6);
      g.fillStyle='rgba(70,90,40,.3)'; g.fillRect(20, 22, 10, 3);
      return c;
    }
    if(kind==='bones'){
      const [c,g]=canvas(52,28);
      g.strokeStyle='#d0c6aa'; g.lineWidth=2.6; g.lineCap='round';
      g.beginPath(); g.moveTo(8,16); g.lineTo(32,12); g.moveTo(18,8); g.lineTo(22,22); g.stroke();
      g.fillStyle='#e0d6bc'; g.beginPath(); g.arc(38,14, 5, 0, TAU); g.fill();
      g.fillStyle='#2a2418'; g.fillRect(36,13, 1.6, 1.6); g.fillRect(40,13, 1.6, 1.6);
      return c;
    }
    if(kind==='web'){
      const [c,g]=canvas(68,68);
      g.strokeStyle='rgba(210,210,200,.32)'; g.lineWidth=1;
      for(let i=0;i<7;i++){ g.beginPath(); g.moveTo(4,4); g.lineTo(10+i*8, 62); g.stroke(); }
      for(let r=12;r<52;r+=8){ g.beginPath(); g.arc(4,4, r, 0.08, 1.45); g.stroke(); }
      return c;
    }
    if(kind==='statue'){
      const [c,g]=canvas(56,100);
      g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(28,92, 16, 5, 0, 0, TAU); g.fill();
      g.fillStyle='#3a3630'; g.fillRect(12, 72, 32, 18);
      g.fillStyle='#4e4a42'; g.fillRect(18, 34, 20, 40);
      g.beginPath(); g.arc(28, 26, 10, 0, TAU); g.fill();
      g.fillStyle='#2e2c28'; g.fillRect(16, 44, 24, 7);
      g.fillStyle='#5a564c'; g.fillRect(14, 70, 28, 4);
      g.strokeStyle='rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(22, 40); g.lineTo(26, 62); g.stroke();
      return c;
    }
    if(kind==='corpse'){
      const [c,g]=canvas(76,36);
      g.fillStyle='rgba(70,12,12,.55)'; g.beginPath(); g.ellipse(38, 22, 28, 9, 0.15, 0, TAU); g.fill();
      g.fillStyle='#3a3028'; g.beginPath(); g.ellipse(32, 20, 22, 7, 0.25, 0, TAU); g.fill();
      g.fillStyle='#d0c6aa'; g.beginPath(); g.arc(56, 16, 6, 0, TAU); g.fill();
      g.fillStyle='#1a140e'; g.fillRect(54, 15, 2, 2); g.fillRect(58, 15, 2, 2);
      g.strokeStyle='rgba(120,150,90,.4)'; g.beginPath(); g.ellipse(38, 20, 28, 10, 0, 0, TAU); g.stroke();
      return c;
    }
    return null;
  }

  function makeIcon(id){
    const [c,g]=canvas(48,48);
    const bg=g.createRadialGradient(24,18,3,24,24,26);
    bg.addColorStop(0,'#3a2c1c'); bg.addColorStop(1,'#0c0a08');
    g.fillStyle=bg; g.fillRect(0,0,48,48);
    g.strokeStyle='rgba(196,164,96,.45)'; g.strokeRect(1.5,1.5,45,45);
    g.strokeStyle='rgba(0,0,0,.4)'; g.strokeRect(3,3,42,42);
    if(id==='dart'){
      g.strokeStyle='#efe6cc'; g.lineWidth=2.6; g.beginPath(); g.moveTo(12,36); g.lineTo(34,12); g.stroke();
      g.fillStyle='#f4ecd4'; g.beginPath(); g.arc(35,11, 4.2, 0, TAU); g.fill();
      g.fillStyle='#2a2418'; g.fillRect(33,10, 1.6, 1.6); g.fillRect(36.4,10, 1.6, 1.6);
    }
    if(id==='drain'){
      g.fillStyle='#8a2018'; g.beginPath(); g.moveTo(24,8); g.quadraticCurveTo(38,24,24,40); g.quadraticCurveTo(10,24,24,8); g.fill();
      g.fillStyle='#e07060'; g.beginPath(); g.arc(24,26, 5, 0, TAU); g.fill();
    }
    if(id==='spear'){
      g.strokeStyle='#f0e6cc'; g.lineWidth=2.8; g.beginPath(); g.moveTo(10,38); g.lineTo(36,12); g.stroke();
      g.fillStyle='#e8dcc0'; g.beginPath(); g.moveTo(38,10); g.lineTo(26,14); g.lineTo(34,22); g.fill();
    }
    if(id==='curse'){
      g.strokeStyle='#b0a0c4'; g.lineWidth=2.2; g.beginPath(); g.arc(24,24, 13, 0, TAU); g.stroke();
      g.fillStyle='#c8b8d4'; g.fillRect(21,14, 6, 20);
      g.fillStyle='#8a78a0'; g.beginPath(); g.arc(24,24, 3, 0, TAU); g.fill();
    }
    if(id==='boom'){
      g.fillStyle='#a04830'; g.beginPath(); g.arc(24,24, 11, 0, TAU); g.fill();
      g.fillStyle='#e0a070'; g.beginPath(); g.arc(21,21, 4, 0, TAU); g.fill();
      g.strokeStyle='#f0d0a0'; g.lineWidth=2;
      g.beginPath(); g.moveTo(24,6); g.lineTo(24,13); g.moveTo(24,35); g.lineTo(24,42); g.moveTo(6,24); g.lineTo(13,24); g.moveTo(35,24); g.lineTo(42,24); g.stroke();
    }
    if(id==='nova'){
      g.strokeStyle='#c8d8a0'; g.lineWidth=2.2;
      g.beginPath(); g.arc(24,24, 14, 0, TAU); g.stroke();
      g.beginPath(); g.arc(24,24, 7, 0, TAU); g.stroke();
      g.fillStyle='#e8f0c8'; g.beginPath(); g.arc(24,24, 2.4, 0, TAU); g.fill();
    }
    return c;
  }

  function makeItem(slot){
    const [c,g]=canvas(40,40);
    g.fillStyle='#120e0c'; g.fillRect(0,0,40,40);
    if(slot==='helm'){
      g.fillStyle='#6a6458'; g.beginPath(); g.arc(20,22, 11, Math.PI, 0); g.fill();
      g.fillRect(9, 22, 22, 6);
      g.fillStyle='#2a2824'; g.fillRect(14, 18, 4, 4); g.fillRect(22, 18, 4, 4);
    } else if(slot==='armor'){
      g.fillStyle='#4a4034'; g.fillRect(12, 10, 16, 22);
      g.fillStyle='#6a5a44'; g.fillRect(8, 12, 6, 10); g.fillRect(26, 12, 6, 10);
      g.fillStyle='#c8a060'; g.fillRect(18, 16, 4, 8);
    } else if(slot==='weapon'){
      g.strokeStyle='#d8d0bc'; g.lineWidth=3; g.beginPath(); g.moveTo(12,30); g.lineTo(28,10); g.stroke();
      g.fillStyle='#6a4a28'; g.fillRect(10, 28, 8, 4);
    } else if(slot==='amulet'){
      g.strokeStyle='#c8a060'; g.lineWidth=2; g.beginPath(); g.arc(20,16, 8, 0.2, Math.PI-0.2); g.stroke();
      g.fillStyle='#8a3030'; g.beginPath(); g.arc(20, 26, 5, 0, TAU); g.fill();
    } else if(slot==='ring'){
      g.strokeStyle='#d8c070'; g.lineWidth=3; g.beginPath(); g.arc(20,22, 8, 0, TAU); g.stroke();
      g.fillStyle='#8a3030'; g.beginPath(); g.arc(20, 14, 2.4, 0, TAU); g.fill();
    } else {
      g.fillStyle='#3a3028'; g.fillRect(10, 16, 8, 16); g.fillRect(22, 16, 8, 16);
      g.fillStyle='#5a4a38'; g.fillRect(9, 28, 10, 5); g.fillRect(21, 28, 10, 5);
    }
    return c;
  }

  function makeGrain(){
    const [c,g]=canvas(128,128);
    const img=g.createImageData(128,128);
    for(let i=0;i<img.data.length;i+=4){
      const v=70+Math.random()*110;
      img.data[i]=img.data[i+1]=img.data[i+2]=v;
      img.data[i+3]=26;
    }
    g.putImageData(img,0,0);
    return c;
  }

  function bake(hash2){
    const TEX={}, SPR={}, PROP={}, ICON={}, ITEM={}, WALL={ dungeon:[], town:[] };
    const kinds=['grass','dirt','path','water','floor','swamp','bone','ruin','cobble','ash','grave','wall'];
    for(const k of kinds) TEX[k]=makeTex(k, hash2);
    for(let v=0; v<4; v++){ WALL.dungeon.push(makeWall(true, v, hash2)); WALL.town.push(makeWall(false, v, hash2)); }
    const actors=['necro','skeleton','archer','ghoul','wraith','golem','robber','cultist','hound','wolf','drowned','hag','boneknight','inquisitor','paladin','wraithling','boss','npc','marrow','vendor'];
    const poses=[
      { leg:0, arm:0, lean:0 },
      { leg:1, arm:0.25, lean:0.18 },
      { leg:0.15, arm:0, lean:0 },
      { leg:-1, arm:-0.15, lean:-0.16 },
      { leg:0.35, arm:1, lean:0.4 },
      { leg:0, arm:0.85, lean:-0.08, cast:1 },
      { leg:-0.3, arm:-0.4, lean:-0.4, hit:1 },
      { leg:0, arm:0, lean:0, death:1 }
    ];
    for(const k of actors){
      SPR[k]=[[],[]];
      for(let f=0; f<2; f++){
        for(const pose of poses) SPR[k][f].push(makeSprite(k, f? -1:1, pose));
      }
    }
    for(const p of ['tree','grave','brazier','house','chapel','well','chest','way','door','stair','pillar','rubble','bones','web','statue','corpse']) PROP[p]=makeProp(p);
    PROP.torch=PROP.brazier;
    for(const id of ['dart','drain','spear','curse','boom','nova']) ICON[id]=makeIcon(id);
    for(const slot of ['helm','armor','weapon','amulet','ring','boots']) ITEM[slot]=makeItem(slot);
    return { TEX, SPR, PROP, ICON, ITEM, WALL, GRAIN: makeGrain() };
  }

  return { bake };
})();
