(() => {
  'use strict';

  const stage = document.querySelector('[data-stone-scene]');
  const canvas = stage?.querySelector('canvas');
  const caption = stage?.querySelector('[data-stone-caption]');
  const pause = document.querySelector('#hero-motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (!canvas || !caption || !pause || preference.matches) return;

  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return;

  const vertex = [
    'attribute vec3 position, normal;',
    'uniform vec3 eye, right, up, forward, offset, scale;',
    'uniform float aspect, zoom, yaw;',
    'varying vec3 surface, grain;',
    'void main(){',
    ' float c=cos(yaw),s=sin(yaw); mat3 rotate=mat3(c,0.,-s, 0.,1.,0., s,0.,c);',
    ' vec3 local=position*scale; vec3 rel=rotate*local+offset-eye;',
    ' float z=dot(rel,forward); surface=rotate*normal; grain=position;',
    ' gl_Position=vec4(zoom*dot(rel,right)/aspect,zoom*dot(rel,up),1.023*z-.285,z);',
    '}'
  ].join('\n');
  const fragment = [
    'precision mediump float;',
    'uniform vec3 tint; uniform float opacity, material;',
    'varying vec3 surface, grain;',
    'float hash(vec3 v){return fract(sin(dot(v,vec3(112.9,173.3,79.7)))*4375.3);}',
    'void main(){',
    ' float mainLight=max(dot(surface,normalize(vec3(-.39,.81,.55))),0.);',
    ' float edge=max(dot(surface,normalize(vec3(.7,.15,-.69))),0.);',
    ' float noise=hash(floor(grain*115.));',
    ' float rough=material * ((noise-.42)*.13-.12*step(.955,noise));',
    ' vec3 rgb=tint*(.5+.52*mainLight+.12*edge+rough)+vec3(.035,.057,.072)*edge;',
    ' if(material<0.) rgb=tint;',
    ' gl_FragColor=vec4(rgb,opacity);',
    '}'
  ].join('\n');

  function compile(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    return shader;
  }

  const program = gl.createProgram();
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const attributes = ['position', 'normal'].map(name => gl.getAttribLocation(program, name));
  const u = Object.fromEntries(['eye','right','up','forward','offset','scale','aspect','zoom','yaw','tint','opacity','material']
    .map(name => [name, gl.getUniformLocation(program, name)]));
  attributes.forEach(at => gl.enableVertexAttribArray(at));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const subtract = (a, b) => a.map((x, i) => x - b[i]);
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const normalise = a => a.map(x => x / (Math.hypot(...a) || 1));
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => { x = clamp(x); return x*x*(3-2*x); };

  function mesh(points, faces) {
    const triangles = [];
    const center = points.reduce((sum, p) => sum.map((x,i) => x + p[i]/points.length), [0,0,0]);
    for (const face of faces) {
      const [a,b,c] = face.map(i=>points[i]);
      let n = normalise(cross(subtract(b,a), subtract(c,a)));
      if (dot(n, subtract(a, center)) < 0) n = n.map(x => -x);
      for (let j = 1; j < face.length - 1; j++) {
        for (const i of [face[0],face[j],face[j+1]]) triangles.push(...points[i], ...n);
      }
    }
    return buffer(triangles, gl.TRIANGLES);
  }

  function buffer(values, mode) {
    const result = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, result);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    return {buffer: result, count: values.length / 6, mode};
  }

  function outline(points, edges) {
    return buffer(edges.flatMap(edge => edge.flatMap(i => [...points[i],0,1,0])), gl.LINES);
  }

  function extrude(width, profile) {
    const n = profile.length;
    const points = [-width/2,width/2].flatMap(x => profile.map(([z,y]) => [x,y,z]));
    const faces = [profile.map((_,i)=>i),profile.map((_,i)=>n+i)];
    const edges = [];
    for(let i=0; i<n; i++){
      const next = (i+1)%n;
      faces.push([i,next,n+next,n+i]);
      edges.push([i,next],[n+i,n+next],[i,n+i]);
    }
    return {solid:mesh(points,faces),wire:outline(points,edges)};
  }

  const cube = extrude(1, [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]);
  const cill = extrude(3.45,[[-.62,0],[.59,0],[.64,.095],[.64,.22],[.50,.29],[-.59,.52],[-.66,.45]]);
  const wheel = (() => {
    const ring = Array.from({length:20},(_,i) => {
      const a=i*Math.PI/10;
      return [Math.cos(a)*.5,Math.sin(a)*.5];
    });
    return extrude(1,ring).solid;
  })();
  const teal=[.52,1,.87], limestone=[.92,.73,.52], steel=[.24,.39,.43], wood=[.67,.43,.24];
  const deck=[.37,.55,.53], tyre=[.115,.16,.18], glass=[.16,.31,.36], amber=[.97,.62,.34];
  const dimensions = outline(
    [[-1.73,.07,.76],[1.73,.07,.76],[-1.73,.07,1.25],[1.73,.07,1.25],
     [-1.63,.07,1.18],[-1.63,.07,1.32],[1.63,.07,1.18],[1.63,.07,1.32],
     [1.9,.07,-.65],[2.02,.07,-.65],[1.9,.07,.65],[2.02,.07,.65]],
    [[0,2],[1,3],[2,3],[4,5],[6,7],[8,9],[10,11],[9,11]]);
  const tag = (() => {
    const values = [];
    const points = [];
    const grid = 11;
    for(let y=0;y<grid;y++) for(let x=0;x<grid;x++){
      const eye = [[0,0],[7,0],[0,7]].find(([a,b]) => x>=a && x<a+4 && y>=b && y<b+4);
      const marked = eye ? x===eye[0] || x===eye[0]+3 || y===eye[1] || y===eye[1]+3 : (x*7+y*13+x*y)%9<4;
      if(!marked) continue;
      const X=(x-5.5)*.018, Y=(y-5.5)*.018;
      const at=points.length;
      points.push([X,Y,0],[X+.017,Y,0],[X+.017,Y+.017,0],[X,Y+.017,0]);
      values.push([at,at+1,at+2,at+3]);
    }
    return mesh(points,values);
  })();
  const ray = outline([[0,0,0],[-.69,-.61,-.91],[-.55,-.64,-.91],[-.42,-.61,-.91]],[[0,1],[0,2],[0,3],[1,3]]);
  const slings = outline([[-1.22,.06,-.52],[-1.22,.06,.52],[-1.22,.88,0],[1.22,.06,-.52],[1.22,.06,.52],[1.22,.88,0]],[[0,2],[1,2],[2,5],[3,5],[4,5]]);

  function draw(body, at, size, tint, opacity=1, material=0, yaw=0) {
    if (opacity <= .006) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, body.buffer);
    attributes.forEach((attribute,index)=>gl.vertexAttribPointer(attribute,3,gl.FLOAT,false,24,index*12));
    gl.uniform3fv(u.offset,at);
    gl.uniform3fv(u.scale,size);
    gl.uniform3fv(u.tint,tint);
    gl.uniform1f(u.opacity,opacity);
    gl.uniform1f(u.material,material);
    gl.uniform1f(u.yaw,yaw);
    gl.depthMask(opacity > .96);
    gl.drawArrays(body.mode,0,body.count);
    gl.depthMask(true);
  }

  function box(at,size,tint,alpha=1,texture=0,yaw=0) {
    draw(cube.solid,at,size,tint,alpha,texture,yaw);
  }

  function pallet(x,y,a=1) {
    for(const z of [-.66,0,.66]){
      box([x,y+.045,z],[3.81,.105,.17],wood,a,.62);
      for(const dx of [-1.6,0,1.6]){
        box([x+dx,y+.15,z],[.24,.17,.27],wood,a,.62);
      }
    }
    for(const dx of [-1.68,-.84,0,.84,1.68]){
      box([x+dx,y+.263,0],[.26,.105,1.65],wood,a,.62);
    }
  }

  function label(x,y,z,alpha) {
    box([x,y,z],[.269,.21,.029],[.94,.97,.91],alpha);
    draw(tag,[x,y,z+.016],[1,1,1],[.07,.13,.14],alpha,-1);
  }

  const phases = [
    [0, 'Estimate', '1,200 × 450 mm · cill profile'],
    [3.6, 'Cast', 'Form the cill in its mould'],
    [6.8, 'Demould', 'Lift the finished cill clear'],
    [9.4, 'Scan', 'Confirm the piece by its QR label'],
    [12.3, 'Pack', 'Place the cill onto its pallet'],
    [15.5, 'Deliver', 'Load the pallet for delivery']
  ];

  let phase = -1;
  function render(t) {
    const bounds = canvas.getBoundingClientRect();
    const quality = Math.min(devicePixelRatio || 1,1.65);
    const width = Math.round(bounds.width * quality);
    const height = Math.round(bounds.height * quality);
    if (!width || !height) return;
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;
      canvas.height=height;
      gl.viewport(0,0,width,height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const mode = phases.reduce((index,entry,i)=> t>=entry[0] ? i : index, 0);
    if (mode !== phase) {
      phase = mode;
      caption.querySelector('strong').textContent = phases[mode][1];
      caption.querySelector('span').textContent = phases[mode][2];
      stage.dataset.phase = String(mode);
    }
    const a = -.32+.78*ease(t/18);
    const distance = 5.6 + .7*ease((t-14)/3);
    const eye=[Math.sin(a)*distance,2.7+Math.sin(t*.23)*.43,Math.cos(a)*distance];
    const target=[.10+1.04*ease((t-14.8)/2.2),.50,.0];
    const forward=normalise(subtract(target,eye));
    const right=normalise(cross(forward,[0,1,0]));
    const up=cross(right,forward);
    gl.uniform3fv(u.eye,eye); gl.uniform3fv(u.right,right); gl.uniform3fv(u.up,up); gl.uniform3fv(u.forward,forward);
    gl.uniform1f(u.zoom,2.55-.42*ease((t-14)/2.2)); gl.uniform1f(u.aspect,width/height);

    const wire = 1-ease((t-2.9)/1.15);
    const mould = ease((t-2.9)/.95)*(1-ease((t-8.0)/1.18));
    const loading = ease((t-11.75)/1.2);
    const carrier = ease((t-15.1)/.86);
    const travel = 3.7*ease((t-16.1)/2.75);
    const deckY = carrier*.32;
    const x=travel;
    const y=.14+.93*ease((t-6.75)/1.42)*(1-ease((t-8.3)/.95))
       + .559*loading+.30*ease((t-11.65)/.8)*(1-ease((t-12.7)/.85))+deckY;
    const end = 1-ease((t-18.15)/.75);
    const renderAlpha = opacity => opacity * end;

    if (carrier>.006) {
      const ramp = x-1.1;
      box([ramp,.22,0],[5.32,.18,1.94],deck,renderAlpha(carrier));
      box([x+2.23,.45,0],[1.34,.43,1.76],amber,renderAlpha(carrier));
      box([x+2.33,.84,0],[1.10,.62,1.58],amber,renderAlpha(carrier));
      box([x+2.37,1.02,.785],[.65,.29,.034],glass,renderAlpha(carrier));
      box([x+2.86,1.015,0],[.039,.29,1.37],glass,renderAlpha(carrier));
      box([x+3.02,.49,.59],[.13,.13,.27],[1,.94,.66],renderAlpha(carrier),-1);
      for(const wx of [-2,-.99,2.25]) for(const z of [-.88,.88]){
        draw(wheel,[x+wx,.17,z],[.23,.48,.48],tyre,renderAlpha(carrier),0,Math.PI*.5);
        draw(wheel,[x+wx,.17,z*1.08],[.038,.23,.23],steel,renderAlpha(carrier),0,Math.PI*.5);
      }
    }
    if (mould>.006) {
      const open = .28*ease((t-6.7)/.78);
      box([0,.035,0],[3.89,.19,1.68],steel,renderAlpha(mould));
      for(const sign of [-1,1]){
        box([0,.23,sign*(.76+open)],[3.82,.35,.17],steel,renderAlpha(mould));
        box([sign*(1.89+open),.23,0],[.18,.35,1.39],steel,renderAlpha(mould));
      }
    }
    if (loading>.006){
      pallet(x,deckY,renderAlpha(loading));
      draw(cill.solid,[x,.32+deckY,-.04],[1,.63,1],limestone,renderAlpha(loading),.86);
      for(const z of [-.36,.34]) box([x,.669+deckY,z],[3.55,.055,.11],wood,renderAlpha(loading),.62);
    }
    const bench = ease((t-8.55)/.65)*(1-ease((t-11.8)/.7));
    if (bench>.006) {
      box([0,.063,0],[3.9,.141,1.44],steel,bench);
      for (const dx of [-1.58,1.58]) for(const z of [-.50,.50]){
        box([dx,-.126,z],[.118,.31,.118],steel,bench);
      }
    }
    const rig = ease((t-6.4)/.48)*(1-ease((t-8.12)/.67));
    draw(slings,[x,y+.17,0],[1,1,1],[.93,.74,.55],rig*.96,-1);
    const fill = ease((t-3.5)/1.65);
    draw(cill.solid,[x,y,0],[1,.18+.82*fill,1],limestone,renderAlpha(1-wire),.94);
    draw(cill.wire,[x,y,0],[1,1,1],teal,renderAlpha(wire),-1);
    draw(dimensions,[x,y,0],[1,1,1],teal,renderAlpha(wire*.84),-1);

    const scan = ease((t-9.14)/.6)*(1-ease((t-11.8)/.62));
    label(x+.87,y+.12,.648,renderAlpha(ease((t-9.15)/.67)));
    if(scan>.006){
      const sweep = .16*Math.sin(t*5.5);
      box([1.42+sweep, y+.83, 1.44],[.35,.22,.48],steel,scan,0,-.41);
      box([1.51+sweep, y+.60, 1.48],[.15,.32,.15],tyre,scan,0,-.41);
      box([1.38+sweep,y+.79,1.63],[.167,.054,.035],teal,scan,-1);
      draw(ray,[1.43+sweep,y+.76,1.56],[1,1,1],teal,scan*(.56+.42*Math.sin(t*6.8)**2),-1);
    }
  }

  let elapsed=0;
  let last;
  let frame=0;
  let onscreen=true;
  let usable=true;

  function schedule() {
    if (usable && !frame && onscreen && !pause.checked && !document.hidden && !preference.matches) {
      frame=requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    frame=0;
    if(last!==undefined) elapsed+=Math.min(.05,(now-last)/1000);
    last=now;
    render(elapsed%19);
    schedule();
  }

  function update() {
    if (frame) cancelAnimationFrame(frame);
    frame=0;
    last=undefined;
    schedule();
  }

  const observer = new IntersectionObserver(entries => {
    onscreen=entries[0].isIntersecting;
    update();
  });
  observer.observe(stage);
  pause.addEventListener('change',update);
  preference.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  canvas.addEventListener('webglcontextlost',() => {
    usable=false;
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    observer.disconnect();
    stage.classList.remove('is-ready');
  });
  stage.classList.add('is-ready');
  if(pause.checked) render(0);
  schedule();
})();
