/* Chess pieces: one profile per piece drives both the 3D model (lathe geometry in Three.js)
   and the flat SVG silhouettes used as ghosts and fallbacks. Edit the profiles to change the shapes. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // [radius, height] points from the bottom centre going up to the top centre
  var KING = [[0,0],[1.1,0],[1.12,.07],[1.06,.15],[.96,.2],[.84,.24],[.8,.3],[.66,.4],[.5,.68],[.4,1.05],[.36,1.45],[.37,1.62],
    [.58,1.7],[.64,1.78],[.6,1.86],[.42,1.93],[.38,2.05],[.42,2.2],[.56,2.45],[.7,2.72],[.76,2.9],[.74,3.02],[.6,3.07],[.34,3.1],
    [.3,3.2],[.2,3.28],[0,3.3]];
  var PAWN = [[0,0],[.86,0],[.9,.08],[.82,.16],[.62,.24],[.52,.4],[.36,.75],[.29,1.1],[.31,1.24],[.52,1.31],[.54,1.4],[.3,1.47],
    [.34,1.6],[.44,1.76],[.44,1.9],[.32,2.02],[.15,2.08],[0,2.1]];
  // cross on top of the king: [x, offset above the crown, width, height]
  var PIECES = {
    king: { pts: KING, w: 1.12, h: 3.95, top: 3.3, cross: [[-.08, 0, .16, .62], [-.26, .3, .52, .16]] },
    queen: { pts: [[0,0],[1.08,0],[1.1,.08],[.94,.2],[.7,.28],[.55,.48],[.4,.8],[.34,1.15],[.42,1.42],[.68,1.55],[.72,1.68],[.5,1.78],[.42,1.96],[.58,2.18],[.64,2.35],[.5,2.48],[.28,2.52],[0,2.52]], w:1.1,h:2.52,top:2.52,cross:[] },
    rook: { pts: [[0,0],[1.08,0],[1.1,.08],[.92,.2],[.68,.28],[.62,.45],[.62,1.75],[.82,1.86],[.82,2.08],[.62,2.16],[.62,2.28],[0,2.28]], w:1.08,h:2.28,top:2.28,cross:[] },
    bishop: { pts: [[0,0],[1.02,0],[1.06,.08],[.9,.2],[.65,.28],[.52,.5],[.36,.95],[.3,1.25],[.42,1.48],[.5,1.7],[.42,1.92],[.25,2.12],[.16,2.28],[0,2.34]], w:1.06,h:2.34,top:2.34,cross:[] },
    knight: { pts: [[0,0],[1.02,0],[1.06,.08],[.9,.2],[.64,.28],[.48,.5],[.4,.82],[.48,1.08],[.68,1.28],[.58,1.48],[.34,1.65],[.42,1.88],[.32,2.12],[.08,2.22],[0,2.22]], w:1.06,h:2.22,top:2.22,cross:[] },
    pawn: { pts: PAWN, w: .9, h: 2.1, top: 2.1, cross: [] }
  };

  /* ---------- flat silhouettes (ghost pieces, fallback, about section) ---------- */
  var uid = 0;
  function silhouette(el) {
    var pc = PIECES[el.getAttribute('data-piece')]; if (!pc) return;
    var H = pc.h, W = pc.w + .08, d = 'M0 ' + H, i, id = 'gold' + (++uid);
    for (i = 1; i < pc.pts.length; i++) d += 'L' + pc.pts[i][0] + ' ' + (H - pc.pts[i][1]);
    for (i = pc.pts.length - 2; i >= 0; i--) d += 'L' + (-pc.pts[i][0]) + ' ' + (H - pc.pts[i][1]);
    d += 'Z';
    var gold = el.hasAttribute('data-gold'), fill = gold ? 'url(#' + id + ')' : 'currentColor';
    var out = gold ? '<defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#6e4f21"/><stop offset=".35" stop-color="#ecce8c"/><stop offset=".62" stop-color="#b98a43"/><stop offset="1" stop-color="#5e421a"/></linearGradient></defs>' : '';
    out += '<path d="' + d + '" fill="' + fill + '"/>';
    pc.cross.forEach(function (c) { out += '<rect x="' + c[0] + '" y="' + (H - (pc.top + c[1] + c[3])) + '" width="' + c[2] + '" height="' + c[3] + '" rx=".03" fill="' + fill + '"/>'; });
    el.setAttribute('viewBox', (-W) + ' 0 ' + (2 * W) + ' ' + H);
    el.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    el.innerHTML = out;
  }
  [].forEach.call(document.querySelectorAll('svg[data-piece]'), silhouette);

  /* ---------- 3D ---------- */
  function envTexture() {                       // a small studio-light map so the gold has something to reflect
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512; var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#3a2813'); gr.addColorStop(.5, '#9a6b30'); gr.addColorStop(1, '#1d140b');
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.shadowColor = '#fff3d6'; g.shadowBlur = 40; g.fillStyle = '#fff6e0';
    [[120,110,70,190],[430,90,110,160],[700,120,60,200],[900,100,90,170]].forEach(function (r) { g.fillRect(r[0], r[1], r[2], r[3]); });
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function boardTexture() {                     // checkerboard that fades out toward the edges
    var c = document.createElement('canvas'); c.width = c.height = 512; var g = c.getContext('2d'), s = 64, x, y;
    for (y = 0; y < 8; y++) for (x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2a1f14' : '#b58b4c'; g.fillRect(x * s, y * s, s, s); }
    g.globalCompositeOperation = 'destination-in';
    var r = g.createRadialGradient(256, 256, 70, 256, 256, 256); r.addColorStop(0, '#000'); r.addColorStop(.7, 'rgba(0,0,0,.8)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 512, 512);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function blobTexture() {                      // soft contact shadow
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
    var r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }
  function piece(type, mat) {
    var pc = PIECES[type], grp = new THREE.Group();
    grp.add(new THREE.Mesh(new THREE.LatheGeometry(pc.pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 96), mat));
    var collar = new THREE.Mesh(new THREE.TorusGeometry(pc.w * .78, .022, 10, 72), mat);
    collar.rotation.x = Math.PI / 2; collar.position.y = .13; grp.add(collar);
    pc.cross.forEach(function (c) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(c[2], c[3], c[2] < .2 ? c[2] : .16), mat);
      m.position.set(c[0] + c[2] / 2, pc.top + c[1] + c[3] / 2, 0); grp.add(m);
    });
    if(type==='rook') {
      for(var k=0;k<4;k++){var merlon=new THREE.Mesh(new THREE.BoxGeometry(.24,.3,.24),mat);merlon.position.set((k%2?-.27:.27),2.38,(k<2?-.27:.27));grp.add(merlon);}
    } else if(type==='queen') {
      var crown=new THREE.Mesh(new THREE.TorusGeometry(.42,.075,10,48),mat);crown.position.y=2.45;grp.add(crown);
      for(var q=0;q<5;q++){var jewel=new THREE.Mesh(new THREE.SphereGeometry(.095,16,12),mat);var a=q*Math.PI*2/5;jewel.position.set(Math.cos(a)*.42,2.58,Math.sin(a)*.42);grp.add(jewel);}
    } else if(type==='bishop') {
      var mitre=new THREE.Mesh(new THREE.SphereGeometry(.19,20,16),mat);mitre.scale.set(.72,1.5,.72);mitre.position.y=2.36;grp.add(mitre);
    } else if(type==='knight') {
      var crest=new THREE.Mesh(new THREE.ConeGeometry(.23,.58,5),mat);crest.position.set(.12,2.27,0);crest.rotation.z=-.35;grp.add(crest);
      var muzzle=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),mat);muzzle.scale.set(1.5,.65,.75);muzzle.position.set(.25,1.95,0);grp.add(muzzle);
    }
    return grp;
  }
  function stageBase(scene) {
    var stage = new THREE.Group(); scene.add(stage);
    var board = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ map: boardTexture(), transparent: true, roughness: .45, metalness: .3 }));
    board.rotation.x = -Math.PI / 2; board.position.y = -.01; stage.add(board);
    return stage;
  }
  function shadow(stage, x, z, s) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, .005, z); stage.add(m);
  }
  var gold = function () { return new THREE.MeshStandardMaterial({ color: 0xd9a94f, metalness: 1, roughness: .24, envMapIntensity: 1.45 }); };
  var dark = function () { return new THREE.MeshStandardMaterial({ color: 0x1b140d, metalness: .82, roughness: .32, envMapIntensity: 1.1 }); };

  function chessBoard(scene) {
    var group = new THREE.Group(); scene.add(group);
    var wood = new THREE.MeshStandardMaterial({color:0x49301b, roughness:.3, metalness:.28});
    var trim = new THREE.MeshStandardMaterial({color:0xc79a51, metalness:.82, roughness:.24});
    var lightSq = new THREE.MeshStandardMaterial({color:0xe8d5b2, roughness:.38, metalness:.08});
    var darkSq = new THREE.MeshStandardMaterial({color:0x49301f, roughness:.34, metalness:.18});
    var base = new THREE.Mesh(new THREE.BoxGeometry(8.65,.28,8.65),wood); base.position.y=-.19; group.add(base);
    var rim = new THREE.Mesh(new THREE.BoxGeometry(8.78,.09,8.78),trim); rim.position.y=-.07; group.add(rim);
    var squares = new THREE.BoxGeometry(.995,.08,.995);
    for(var z=0;z<8;z++) for(var x=0;x<8;x++) {
      var tile = new THREE.Mesh(squares,(x+z)%2?darkSq:lightSq);
      tile.position.set(x-3.5,-.005,z-3.5); group.add(tile);
    }
    return group;
  }
  function addChessman(group, type, material, x, z, scale) {
    var obj=piece(type,material); obj.scale.setScalar(scale); obj.position.set(x,.04,z); group.add(obj); return obj;
  }
  var builders = {
    hero: function (scene) {
      var stage = new THREE.Group(); scene.add(stage); chessBoard(stage);
      var white = new THREE.MeshStandardMaterial({color:0xf1e5ce, metalness:.38, roughness:.23});
      var black = new THREE.MeshStandardMaterial({color:0x24180f, metalness:.72, roughness:.27});
      var files=['rook','knight','bishop','queen','king','bishop','knight','rook'];
      var pieces=[];
      for(var f=0;f<8;f++) {
        pieces.push(addChessman(stage,files[f],black,f-3.5,-3.5,.27));
        pieces.push(addChessman(stage,'pawn',black,f-3.5,-2.5,.22));
        pieces.push(addChessman(stage,'pawn',white,f-3.5,2.5,.22));
        pieces.push(addChessman(stage,files[f],white,f-3.5,3.5,.27));
      }
      // A restrained knight move gives the full set a clear, living focal point.
      var whiteKnight=pieces[7];
      stage.rotation.y=-.28;
      return { update:function(t) {
        if(!reduce) {
          var phase=(t%8)/8, travel=phase<.5?phase*2:(1-phase)*2;
          whiteKnight.position.x=-2.5+travel; whiteKnight.position.z=3.5-travel*2.0;
          whiteKnight.position.y=.04+Math.sin(travel*Math.PI)*.32;
          whiteKnight.rotation.y=Math.sin(t*.45)*.08;
          stage.rotation.y=-.28+Math.sin(t*.13)*.025;
        }
      }};
    },
    band: function (scene) {
      var stage = stageBase(scene), mg = gold();
      var king = piece('king', mg); king.position.set(1.4, 0, 0); stage.add(king); shadow(stage, 1.4, 0, 3.2);
      var fallen = piece('king', mg); fallen.scale.setScalar(.8); fallen.rotation.z = Math.PI / 2; fallen.rotation.y = .5;
      fallen.position.set(-1.6, .86, .8); stage.add(fallen);
      var pawn = piece('pawn', dark()); pawn.scale.setScalar(.6); pawn.position.set(-.1, 0, -1.4); stage.add(pawn);
      return { update: function (t) {
        king.rotation.y = reduce ? .6 : t * .3;
        fallen.rotation.y = reduce ? .5 : .5 + Math.sin(t * .45) * .08;
        pawn.rotation.y = reduce ? -.2 : -.2 + Math.sin(t * .55) * .16;
      } };
    }
  };

  function mount(canvas, name, cfg, onFail) {
    if (!window.THREE || !canvas) return false;
    try { return build3d(canvas, name, cfg, onFail); } catch (e) { if (window.console) console.warn('3D disabled:', e); return false; }
  }
  function build3d(canvas, name, cfg, onFail) {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0); renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    var scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromEquirectangular(envTexture()).texture; pm.dispose();
    var camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
    camera.position.set(cfg.cam[0], cfg.cam[1], cfg.cam[2]); camera.lookAt(cfg.look[0], cfg.look[1], cfg.look[2]);
    var key = new THREE.DirectionalLight(0xffe2b0, 2.1); key.position.set(-5, 10, 7); key.castShadow = true; key.shadow.mapSize.set(1024,1024); scene.add(key);
    var rim = new THREE.DirectionalLight(0xffc27a, 1.2); rim.position.set(5, 3, -4); scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, .48));
    var api = builders[name](scene), vis = true, running = false, t0 = performance.now();
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix(); loop();
    }
    function frame(now) {
      running = false; if (!vis || document.hidden) return;
      try { api.update((now - t0) / 1000); renderer.render(scene, camera); }
      catch (e) { canvas.hidden = true; if (onFail) onFail(); return; }
      if (!reduce) { running = true; requestAnimationFrame(frame); }
    }
    function loop() { if (!running) { running = true; requestAnimationFrame(frame); } }
    if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) loop(); }).observe(canvas);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loop(); });
    size(); return true;
  }

  function heroFallback() {
    var c = document.getElementById('heroCanvas'); if (c) c.hidden = true;
    var fb = document.querySelector('.king-fb'); if (fb) fb.style.display = 'block';
  }
  function bandFallback() { var b = document.getElementById('bandCanvas'); if (b) b.hidden = true; }
  if (!mount(document.getElementById('heroCanvas'), 'hero', { cam: [9.5, 12.5, 15.5], look: [0, .1, 0] }, heroFallback)) heroFallback();
  if (!mount(document.getElementById('bandCanvas'), 'band', { cam: [0, 2.4, 13], look: [0, 1.3, 0] }, bandFallback)) bandFallback();
})();
