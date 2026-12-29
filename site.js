/* iConstantine. One script for every page; every visible word lives in the pages themselves. The gate and the lost page use only the opening and the focus brackets. */
(function () {
  'use strict';
  var root = document.documentElement,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    fine = matchMedia('(pointer:fine)').matches,
    phone = matchMedia('(max-width:768px)');
  var CORNERS = '<i></i><i></i><i></i><i></i>';
  function $(q, e) {
    return (e || document).querySelector(q);
  }
  function all(q) {
    return [].slice.call(document.querySelectorAll(q));
  }
  function light(e, x, y) {
    e.style.setProperty('--lx', x.toFixed(0) + 'px');
    e.style.setProperty('--ly', y.toFixed(0) + 'px');
  }
  /* run once per frame however often the event fires */
  function framed(f) {
    var id = 0,
      last;
    return function (e) {
      last = e;
      if (!id)
        id = requestAnimationFrame(function () {
          id = 0;
          f(last);
        });
    };
  }
  function once(els, at, margin, f) {
    var o = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            o.unobserve(e.target);
            f(e.target);
          }
        });
      },
      { threshold: at, rootMargin: margin },
    );
    els.forEach(function (e) {
      o.observe(e);
    });
  }
  root.classList.add('js');
  /* on a phone the lights follow the hand the way they follow the mouse on a computer: f(x, y), both -1 to 1, right and down. Measured from how the phone is being held, and that middle drifts after the hand, so lying on the sofa works too.
   iPhones ask the visitor first, and refuse to ask before a finger has touched the page; the first scroll or tap anywhere brings the question up. The answer holds from page to page */
  var leans = [],
    leaning = false;
  if (!fine && !calm && window.DeviceOrientationEvent)
    (function () {
      var mid, turn, before, from;
      function read(e) {
        if (e.beta === null || e.gamma === null) return;
        var q = Math.PI / 180,
          b = e.beta * q,
          g = e.gamma * q,
          a = (window.orientation !== undefined ? window.orientation : screen.orientation ? screen.orientation.angle : 0) * q,
          u = -Math.cos(b) * Math.sin(g),
          v = Math.sin(b);
        /* where up is, seen from the screen: towards its right, its top, and out of the glass */
        var up = [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a), Math.cos(b) * Math.cos(g)];
        if (a !== turn) {
          turn = a;
          mid = up;
          before = e.timeStamp;
        }
        var k = 1 - Math.exp(-Math.min(100, e.timeStamp - before) / 5000);
        before = e.timeStamp;
        mid = mid.map(function (m, i) {
          return m + (up[i] - m) * k;
        });
        function span(n) {
          return Math.max(-1, Math.min(1, n / 0.27));
        }
        leaning = true;
        leans.forEach(function (f) {
          f(span(mid[0] - up[0]), span(mid[2] * up[1] - mid[1] * up[2]));
        });
      }
      function listen() {
        addEventListener('deviceorientation', read);
      }
      if (!DeviceOrientationEvent.requestPermission) {
        listen();
        return;
      }
      function ask() {
        removeEventListener('touchend', touched);
        DeviceOrientationEvent.requestPermission().then(
          function (yes) {
            if (yes === 'granted') listen();
          },
          function () {
            addEventListener('touchend', touched, { passive: true });
          },
        );
      }
      /* never on the language chooser, which moves on by itself, over the booking window, on a tap that is meant for a link or a button, nor for a touch that began during the opening: the next touch asks instead */
      function touched(e) {
        var t = e.changedTouches[0],
          tap = from && Math.hypot(t.clientX - from.clientX, t.clientY - from.clientY) < 10;
        if (from && $('.pkg-deck') && !$('dialog[open]') && !(tap && e.target.closest('a,button,input'))) ask();
      }
      addEventListener(
        'touchstart',
        function (e) {
          from = opening() ? null : e.changedTouches[0];
        },
        { passive: true },
      );
      /* allowed on an earlier page: Safari says yes without asking again */
      ask();
    })();
  var still = calm || !root.classList.contains('focusing');
  function filming() {
    return root.classList.contains('film');
  }
  /* the logo film down to its last frame, or on later visits the lens finding its focus: nothing may cover it */
  var hunting = !still;
  function opening() {
    return filming() || hunting || !!$('.film-box.on');
  }
  /* now, or as soon as the film opens onto the page */
  function onstage(f) {
    if (filming()) addEventListener('filmend', f, { once: true });
    else f();
  }

  /* first visit: the logo film plays once, then its light tunnel opens onto the finished page. A tap, a key or a scroll skips it, and if it can't start or gets stuck the page simply shows.
   All times are seconds into this cut of the film: the tunnel opens at 4.4 and the last frame is at 5.47; after that only its sound rings on. A new cut needs new times, and a new name for 'ic_film' here and in every page's head, or people who saw this one never see it.
   The page calls film.mp4 'quicktime' on purpose: Safari takes it, the others pass and play the .webm; each only shows its own one see-through */
  if (filming())
    (function () {
      var OPENS = 4.4,
        OVER = 5.47,
        LOGO_FITS = 2.06,
        box = $('.film-box'),
        v = $('video', box),
        at = 0,
        wait = 0,
        total = 0,
        before = performance.now(),
        done;
      function ramp(a, b, t) {
        t = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return t * t * (3 - 2 * t);
      }
      function reveal() {
        if (filming()) {
          root.classList.remove('film');
          dispatchEvent(new Event('filmend'));
        }
      }
      function end() {
        if (done) return;
        done = true;
        v.pause();
        reveal();
        box.animate({ opacity: [1, 0] }, 350).onfinish = function () {
          box.remove();
          v.textContent = '';
          v.load(); /* stops the rest of the download */
        };
      }
      function skip() {
        if (filming()) end();
      }
      function tick(now) {
        if (done) return;
        var t = v.currentTime,
          H = innerHeight,
          full = Math.max(H, (innerWidth * 16) / 9),
          fit = Math.min(full, H * LOGO_FITS);
        /* a hidden tab stops this clock, so the film waits for whoever opened the page in the background */
        if (t !== at) {
          if (!at)
            try {
              localStorage.setItem('ic_film', '1');
            } catch (e) {}
          at = t;
          wait = 0;
        } else wait += Math.min(600, now - before);
        total += Math.min(600, now - before);
        before = now;
        /* never started, got stuck, or keeps stuttering */
        if (wait > (at ? 2000 : 3500) || (v.muted && total > 9000)) {
          end();
          return;
        }
        /* the film is upright: on a wide screen it fills the width for the close-ups and steps back so the whole logo fits in between; its sides fade out, only a little while the logo stands there */
        box.classList.toggle('wide', fit < full);
        if (fit < full) {
          var s = (fit + (full - fit) * (1 - ramp(1.9, 2.8, t) + ramp(3.15, 3.95, t))) / full;
          v.style.setProperty('--s', s.toFixed(4));
          v.style.setProperty('--e', (Math.min(24, (1 - s) * 90) * (1 - 0.8 * (ramp(2.1, 2.6, t) - ramp(3.3, 3.7, t)))).toFixed(2) + '%');
        }
        if (t >= OPENS) reveal();
        if (t >= OVER && v.muted) {
          end();
          return;
        }
        requestAnimationFrame(tick);
      }
      /* on a connection this slow the visitor is better off with the page */
      if (performance.now() > 3000) {
        done = true;
        reveal();
        return;
      }
      /* Safari never starts a film still marked preload=none if play() comes before it has looked at the file */
      box.classList.add('on');
      v.preload = 'auto';
      v.addEventListener('ended', end);
      v.play().catch(end);
      requestAnimationFrame(tick);
      $('.film-sound').addEventListener('click', function (e) {
        e.stopPropagation();
        if (!filming()) return;
        box.classList.add('loud');
        total = 0;
        v.muted = false;
        v.currentTime = 0;
        v.play().catch(end);
      });
      box.addEventListener('click', skip);
      addEventListener('wheel', skip, { passive: true });
      addEventListener(
        'touchmove',
        function (e) {
          if (!e.target.closest || !e.target.closest('.film-sound')) skip();
        },
        { passive: true },
      );
      addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || (e.key !== 'Tab' && e.key !== 'Shift' && !box.contains(e.target))) skip();
      });
      box.addEventListener('focusout', function (e) {
        if (e.relatedTarget && !box.contains(e.relatedTarget)) skip();
      });
    })();

  /* the WebGL steps both lights share: behind the logo and behind the portrait */
  var V = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}';
  function kit(gl) {
    function prog(v, f) {
      var p = gl.createProgram();
      [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ].forEach(function (x) {
        var s = gl.createShader(x[0]);
        gl.shaderSource(s, x[1]);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.bindAttribLocation(p, 0, 'a');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      var u = {};
      for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        var k = gl.getActiveUniform(p, i).name;
        u[k] = gl.getUniformLocation(p, k);
      }
      return { p: p, u: u };
    }
    function buf(data, size) {
      var a = gl.createVertexArray();
      gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
      return a;
    }
    function tex(unit) {
      var t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ].forEach(function (p) {
        gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]);
      });
      return t;
    }
    return { prog: prog, buf: buf, tex: tex };
  }

  /* opening: gold light behind the official logo, dust with real depth of field, tap or point to refocus. Decoration only: if it fails, everything below still runs */
  try {
    (function () {
      var hero = document.getElementById('hero'),
        cv = document.getElementById('lens'),
        mark = $('.mark'),
        img = $('.mark img');
      var depth = [
          [mark, 0],
          [$('.sign'), 0.05],
          [$('.hero-title'), -0.08],
        ],
        ring = $('.scale-ring div');
      function show() {
        hunting = false;
        root.classList.remove('focusing');
        depth.forEach(function (d) {
          d[0].style.filter = d[0].style.opacity = '';
        });
      }
      function plain() {
        root.classList.add('nolens');
        cv.style.display = 'none';
        show();
      }

      var gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
      if (!gl) {
        plain();
        return;
      }
      var k = kit(gl),
        prog = k.prog,
        buf = k.buf,
        tex = k.tex;
      /* light shafts: walk from each pixel towards the light and see how much the logo lets through */
      var RAYS =
        '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 R,L;uniform vec4 B;uniform float T;uniform sampler2D M;' +
        'float m(vec2 p){vec2 q=(p-B.xy)/B.zw;return any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?0.:texture(M,q).a;}' +
        'float h(vec2 p){return fract(52.9829*fract(dot(p,vec2(.0671,.00584))));}' +
        'float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 k=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}' +
        'void main(){vec2 p=vec2(v.x,1.-v.y)*R,d=p-L;float S=B.z,l=length(d);vec2 u=d/max(l,1.),s=L+u*min(l,S*.95),st=(L-s)/56.;s+=st*h(gl_FragCoord.xy);float a=0.;' +
        'for(int i=0;i<56;i++){float r=length(s-L)/S;a+=exp(-r*r*8.)*(1.-m(s));s+=st;}a/=56.;' +
        'float g=atan(u.y,u.x),f=.62+.55*n1(vec2(g*5.,T*.10+l/S*.7))*n1(vec2(g*13.-T*.05,3.));' +
        'float r=l/S;a*=f*exp(-r*.92)*mix(.05,1.,smoothstep(.34,.80,r));o=vec4(a,0,0,1);}';
      var SHOW =
        '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 R,L;uniform float S,K,T;uniform sampler2D A;' +
        'void main(){vec2 p=vec2(v.x,1.-v.y)*R,d=p-L,e=5./R;float a=(texture(A,v).r*2.+texture(A,v+e*vec2(1,.4)).r+texture(A,v-e*vec2(1,.4)).r+texture(A,v+e*vec2(-.4,1)).r+texture(A,v-e*vec2(-.4,1)).r)/6.;a=max(0.,a*4.7-.05);a=mix(a*a*1.5,a,.42);vec3 c=vec3(1.,.70,.25)*a*.92+vec3(1.,.90,.62)*a*a*.55;' +
        'float s=exp(-abs(d.y)/(S*.010+K*S*.022))*exp(-abs(d.x)/(S*(.9+K*1.5)));c+=vec3(1.,.82,.50)*s*(.05+K*.95)*smoothstep(.36,.85,abs(d.x)/S);' +
        'c+=vec3(.0078,.0078,.0157);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5)-.5)/160.;o=vec4(c,1);}';
      /* dust: sharp where the lens is focused, a soft hexagon of the logo's shutter where it is not */
      var PV =
        '#version 300 es\nin vec4 a;uniform vec2 R,P;uniform float T,F,D,Q;uniform sampler2D A;out float w,b;out vec3 c;' +
        'void main(){vec2 u=vec2(fract(a.x+sin(T*.05+a.w*40.)*.012),fract(a.y-T*(.004+.007*a.w)));vec2 p=(u*1.24-.12)*R+P*a.z*34.;float k=abs(a.z*1.15-F);w=min(1.5+a.w*1.3+k*k*62.+k*20.,150.);' +
        'gl_PointSize=w*D;vec2 n=p/R;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0,1);float l=texture(A,vec2(n.x,1.-n.y)).r;' +
        'b=(1./(1.+w*w*.030)+.012)*(.35+min(l,.5)*7.)*(.6+.4*sin(T*(.4+a.w)+a.w*50.))*Q;c=mix(vec3(1.,.62,.20),vec3(1.,.88,.62),fract(a.w*7.));}';
      var PF =
        '#version 300 es\nprecision highp float;in float w,b;in vec3 c;out vec4 o;void main(){vec2 q=abs(gl_PointCoord*2.-1.);float d=mix(length(q),max(q.x*.866+q.y*.5,q.y)/.92,smoothstep(3.,9.,w)),e=max(3./w,.05);' +
        'float f=smoothstep(1.,1.-e,d)*mix(1.,.55+.6*smoothstep(.62,.95,d),smoothstep(8.,24.,w));o=vec4(c*b*f,1);}';
      var rays = prog(V, RAYS),
        comp = prog(V, SHOW),
        dust = prog(PV, PF);
      if (!rays || !comp || !dust) {
        plain();
        return;
      }
      var quad = buf([-1, -1, 3, -1, -1, 3], 2),
        N = phone.matches ? 130 : 260,
        pts = [];
      for (var i = 0; i < N; i++) {
        var z = Math.random() * 2 - 1;
        pts.push(Math.random(), Math.random(), z * Math.abs(z) * 0.4 + z * 0.6, Math.random());
      }
      var cloud = buf(pts, 4);
      var maskT = tex(0),
        rayT = tex(1),
        fbo = gl.createFramebuffer(),
        W = 0,
        H = 0,
        D = 1,
        rw = 0,
        rh = 0,
        box = [0, 0, 1, 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      function measure() {
        var h = hero.getBoundingClientRect(),
          t = mark.style.transform;
        mark.style.transform = '';
        var r = mark.getBoundingClientRect();
        mark.style.transform = t;
        box = [r.left - h.left, r.top - h.top, r.width, r.height];
        if (hero.offsetWidth === W && hero.offsetHeight === H) return;
        W = hero.offsetWidth;
        H = hero.offsetHeight;
        D = Math.min(devicePixelRatio || 1, 1.5);
        cv.width = Math.round(W * D);
        cv.height = Math.round(H * D);
        rw = Math.round(W / 3);
        rh = Math.round(H / 3);
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rayT, 0);
      }
      var px = 0,
        py = 0,
        tx = 0,
        ty = 0,
        focus = still ? 0 : 1.7,
        aim = 0,
        flash = 0,
        born = 0,
        last = 0,
        clock = 0,
        raf = 0,
        seen = true,
        settled = still,
        held;
      function use(g) {
        gl.useProgram(g.p);
        return g.u;
      }
      function draw() {
        var lx = box[0] + box[2] * (0.562 + px * 0.1),
          ly = box[1] + box[3] * (0.6 + py * 0.1),
          u;
        gl.disable(gl.BLEND);
        gl.bindVertexArray(quad);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, rw, rh);
        u = use(rays);
        gl.uniform2f(u.R, W, H);
        gl.uniform2f(u.L, lx, ly);
        gl.uniform4f(u.B, box[0] + px * 9, box[1] + py * 7, box[2], box[3]);
        gl.uniform1f(u.T, clock);
        gl.uniform1i(u.M, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, cv.width, cv.height);
        u = use(comp);
        gl.uniform2f(u.R, W, H);
        gl.uniform2f(u.L, lx, ly);
        gl.uniform1f(u.S, box[2]);
        gl.uniform1f(u.K, flash);
        gl.uniform1f(u.T, clock);
        gl.uniform1i(u.A, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindVertexArray(cloud);
        u = use(dust);
        gl.uniform2f(u.R, W, H);
        gl.uniform2f(u.P, px, py);
        gl.uniform1f(u.T, clock);
        gl.uniform1f(u.F, focus);
        gl.uniform1f(u.D, D);
        gl.uniform1f(u.Q, 0.62);
        gl.uniform1i(u.A, 1);
        gl.drawArrays(gl.POINTS, 0, N);
        [mark, depth[1][0]].forEach(function (e) {
          e.style.setProperty('--gx', (40 + px * 46).toFixed(1) + '%');
        });
        mark.style.setProperty('--gy', (34 + py * 46).toFixed(1) + '%');
        /* 84 is the width of one step in .scale-ring b; step 4 is the '2 m' the page rests on */
        if (ring) ring.style.transform = 'translateX(' + (-84 * (4 - focus * 1.7 + Math.min(1, scrollY / H) * 4)).toFixed(1) + 'px)';
      }
      /* the lens hunts past the subject, comes back and locks */
      var pull = [
        [0, 1.7],
        [1.25, -0.34],
        [1.95, 0.1],
        [2.35, 0],
      ];
      function hunt(t) {
        for (var i = 1; i < pull.length; i++)
          if (t < pull[i][0]) {
            var a = pull[i - 1],
              b = pull[i],
              k = (t - a[0]) / (b[0] - a[0]);
            k = k * k * (3 - 2 * k);
            return a[1] + (b[1] - a[1]) * k;
          }
        return 0;
      }
      function frame(now) {
        raf = 0;
        if (!seen || document.hidden) return;
        var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        last = now;
        clock += dt;
        if (!settled) {
          born += dt;
          focus = hunt(born);
          flash = Math.max(0, 1 - Math.abs(born - 2.3) / (born < 2.3 ? 0.22 : 1.5));
          flash *= flash;
          root.classList.remove('focusing');
          depth.forEach(function (d) {
            var k = Math.abs(d[1] - focus);
            d[0].style.filter = k > 0.012 ? 'blur(' + (k * 15).toFixed(2) + 'px)' : '';
            d[0].style.opacity = Math.max(0, Math.min(1, 1.12 - k * 0.72));
          });
          if (born > 3.9) {
            settled = true;
            flash = 0;
            show();
          }
        } else focus += (aim - focus) * (1 - Math.exp(-dt * 3.4));
        var idle = fine ? 0 : leaning ? 0.2 : 1,
          e = 1 - Math.exp(-dt * (leaning ? 6 : 3));
        px += (tx + idle * Math.sin(clock * 0.31) * 0.55 - px) * e;
        py += (ty + idle * Math.sin(clock * 0.23 + 1) * 0.4 - py) * e;
        mark.style.transform = 'translate3d(' + (px * 9).toFixed(2) + 'px,' + (py * 7).toFixed(2) + 'px,0)';
        draw();
        raf = requestAnimationFrame(frame);
      }
      function go() {
        if (!raf && !calm && !filming()) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      }
      function start() {
        var c = document.createElement('canvas');
        c.width = 512;
        c.height = Math.round((512 * img.naturalHeight) / img.naturalWidth);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, maskT);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        /* the picture came so late that the page already showed itself: leave it as it is */
        if (!settled && performance.now() > 4500) {
          settled = true;
          focus = 0;
          show();
        }
        measure();
        if (calm) {
          show();
          draw();
          return;
        }
        new IntersectionObserver(function (e) {
          seen = e[e.length - 1].isIntersecting;
          if (seen) go();
          else hunting = false;
        }).observe(hero);
        document.addEventListener('visibilitychange', go);
        onstage(go);
      }
      addEventListener('resize', function () {
        measure();
        if (calm) draw();
      });
      if (document.fonts && document.fonts.ready)
        document.fonts.ready.then(function () {
          if (W) measure();
        });
      cv.addEventListener('webglcontextlost', function () {
        cancelAnimationFrame(raf);
        raf = 1;
        plain();
      });
      if (img.complete && img.naturalWidth) start();
      else {
        img.addEventListener('load', start);
        img.addEventListener('error', plain);
      }

      if (!calm) {
        leans.push(function (x, y) {
          tx = x;
          ty = y;
        });
        hero.addEventListener(
          'pointermove',
          function (e) {
            if (e.pointerType === 'mouse') {
              tx = (e.clientX / innerWidth) * 2 - 1;
              ty = (e.clientY / innerHeight) * 2 - 1;
            }
          },
          { passive: true },
        );
        hero.addEventListener('click', function (e) {
          if (!settled || e.target.closest('a,button')) return;
          var h = hero.getBoundingClientRect(),
            x = e.clientX - h.left,
            y = e.clientY - h.top,
            s = document.createElement('div');
          s.className = 'af-tap';
          s.style.left = x + 'px';
          s.style.top = y + 'px';
          s.innerHTML = CORNERS;
          hero.appendChild(s);
          s.addEventListener('animationend', function (e) {
            if (e.target === s) s.remove();
          });
          var d = Math.hypot(x - box[0] - box[2] / 2, y - box[1] - box[3] / 2) / box[2];
          aim = d < 0.6 ? 0 : (y < box[1] + box[3] / 2 ? -1 : 1) * Math.min(1, d * 0.55);
          clearTimeout(held);
          held = setTimeout(function () {
            aim = 0;
          }, 2600);
        });
      }
    })();
  } catch (e) {
    hunting = false;
    root.classList.remove('focusing');
    console.error(e);
  }

  /* behind the lens: an unseen projector right behind the head, shining at the visitor. The portrait itself blocks the lamp, so the beams come round the hair and shoulders.
   Decoration only: without WebGL the plain glow in the stylesheet stays */
  try {
    (function () {
      var wrap = $('.filmmaker-portrait-wrap'),
        img = wrap && $('.filmmaker-portrait', wrap);
      if (!img) return;
      /* beams, at a third of the size: how much lamp reaches each point past the portrait, times the film running through the gate. Red, green and blue leave the glass at slightly different angles, which is what makes the rainbow edges */
      var BEAM =
        '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 R,L;uniform vec4 B;uniform float T,K;uniform sampler2D M;' +
        'float m(vec2 p){vec2 q=(p-B.xy)/B.zw;return any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?0.:textureLod(M,q,2.).a;}' +
        'float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}' +
        'float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h(i),h(i+e.yxx),f.x),mix(h(i+e.xyx),h(i+e.yyx),f.x),f.y),mix(mix(h(i+e.xxy),h(i+e.yxy),f.x),mix(h(i+e.xyy),h(i+e.yyy),f.x),f.y),f.z);}' +
        /* the same left and right of the lamp: the shimmer lives on, but it never carries the light to one side */
        'float even(vec2 u,float z){return .5*(n(vec3(u+9.,z))+n(vec3(vec2(-u.x,u.y)+9.,z)));}' +
        'float film(vec2 u,float l){float a=even(u*1.7,T*.13),b=even(u*4.6,l*.9-T*.34),c=n(vec3(u*10.,l*1.6-T*.62));return smoothstep(.26,.96,a*.52+b*.48)*(.72+.44*c);}' +
        'void main(){vec2 p=vec2(v.x,1.-v.y)*R,d=p-L;float S=B.z,g=length(d),l=g/S;vec2 u=d/max(g,1.),st=-d/40.,s=p+st*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float a=0.,w=0.;' +
        'for(int i=0;i<40;i++){float k=1.-float(i)/40.,q=.25+k;a+=q*(1.-m(s));w+=q;s+=st;}a=a/w;a=smoothstep(.12,.95,a);' +
        'float e=.018+.05*min(l,1.);vec3 f=vec3(film(u+vec2(-u.y,u.x)*e,l),film(u,l),film(u-vec2(-u.y,u.x)*e,l));' +
        'float air=.72+.5*n(vec3(p/S*3.1-vec2(T*.05,T*.03),T*.07));' +
        'o=vec4(f*a*air*exp(-l*1.55)*K,1);}';
      /* what the eye gets: warm lamp, prism edges, the hologram that turns with the viewer, and the glare that spills over the outline when the lamp nearly peeks out */
      var LOOK =
        '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 R,L,P;uniform vec4 B;uniform float T,K,Q,F;uniform sampler2D A,M;' +
        'void main(){vec2 p=vec2(v.x,1.-v.y)*R,d=p-L,e=4./R;float S=B.z,l=length(d)/S;vec3 a=(texture(A,v).rgb*2.+texture(A,v+e*vec2(1,.4)).rgb+texture(A,v-e*vec2(1,.4)).rgb+texture(A,v+e*vec2(-.4,1)).rgb+texture(A,v-e*vec2(-.4,1)).rgb)/6.;' +
        'a*=.40*exp(-l*2.4);float b=dot(a,vec3(.34,.4,.26));vec3 c=mix(vec3(1.,.60,.21),vec3(1.,.90,.70),smoothstep(.04,.5,b))*b*2.1+(a-b)*vec3(1.5,.8,2.2);' +
        'float g=atan(d.y,d.x);vec3 i=.5+.5*cos(6.2832*(l*1.5+sin(g*2.+T*.11)*.22+P.x*.45-P.y*.3-T*.035+vec3(0.,.33,.62)));c+=(i*.8+.1)*vec3(1.,.56,1.2)*(b*.85+.03)*smoothstep(.16,.42,l)*exp(-l*1.5)*1.25*K;' +
        'float r=exp(-l*l*17.);c+=vec3(1.,.70,.32)*r*(.15+Q*.05)*K+vec3(1.,.55,.20)*exp(-l*4.2)*.10*K;' +
        'float y=abs(d.y)/S,x=abs(d.x)/S;c+=mix(vec3(1.,.76,.44),vec3(.55,.62,1.),smoothstep(.15,.9,x))*(exp(-y*y*2600.)*.08+exp(-y*30.)*.03)*exp(-x*4.4)*(.42+Q*.3)*K;' +
        'vec2 q=(p-B.xy)/B.zw;float k=any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?0.:textureLod(M,q,0.).a,j=k*(1.-smoothstep(.46,.94,textureLod(M,q,3.7).a));c*=1.-.995*k*(1.-j);c+=vec3(1.,.70,.34)*j*exp(-l*2.6)*(.18+Q*.08)*K;' +
        'vec2 z=abs(v*2.-1.);c*=smoothstep(1.,.42,length(v*2.-1.))*mix(1.,smoothstep(1.08,.70,(p.y-B.y)/B.w),F);c=1.-exp(-c*1.25);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5)-.5)/170.;c=max(c,0.);o=vec4(c,max(c.r,max(c.g,c.b)));}';
      /* dust in the beam: carried slowly out of the lens towards the visitor, glinting as each speck turns, brightest where a beam hits it */
      var DUST =
        '#version 300 es\nin vec4 a;uniform vec2 R,L,P;uniform vec4 B;uniform float T,D,K;uniform sampler2D A,M;out vec4 c;out float w;' +
        'void main(){float z=fract(a.z-T*(.012+.016*a.w)),y=mix(.34,2.3,z*z*.55+z*.45);vec2 q=(a.xy*2.-1.)*.95+vec2(sin(T*.21+a.w*40.),cos(T*.17+a.w*23.))*.035;vec2 p=L+q/y*B.z*.86-P*B.z*.05/y;' +
        'float k=abs(1./y-1.05);w=1.5+pow(fract(a.w*9.),3.)*2.6+k*k*10.;gl_PointSize=(w+1.)*D;vec2 n=p/R;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0,1);vec3 l=texture(A,vec2(n.x,1.-n.y)).rgb;float t=.5+.5*sin(T*(.7+a.w*1.9)+a.w*70.);' +
        'vec2 m=(p-B.xy)/B.zw;float s=any(lessThan(m,vec2(0)))||any(greaterThan(m,vec2(1)))?0.:textureLod(M,m,2.).a;' +
        'float b=(.14+min(dot(l,vec3(.33)),.55)*8.5)*(.34+2.1*t*t*t*t)/(1.+w*w*.045)*smoothstep(0.,.12,z)*smoothstep(1.,.86,z)*exp(-length(p-L)/B.z*.75)*(1.-s*.97)*K;' +
        'c=vec4(mix(vec3(1.,.83,.52),.55+.45*cos(6.2832*(a.w*5.+P.x*.4+vec3(0.,.33,.62))),step(.72,fract(a.w*31.))*.75),1)*b;}';
      var SPECK =
        '#version 300 es\nprecision highp float;in vec4 c;in float w;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);o=c*mix(exp(-d*d*4.),smoothstep(1.,.72,d)*(.6+.4*smoothstep(.4,.9,d)),smoothstep(4.,9.,w));}';

      function build() {
        var cv = document.createElement('canvas'),
          gl = cv.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
        if (!gl) return;
        var k = kit(gl),
          beam = k.prog(V, BEAM),
          look = k.prog(V, LOOK),
          dust = k.prog(DUST, SPECK);
        if (!beam || !look || !dust) return;
        var quad = k.buf([-1, -1, 3, -1, -1, 3], 2),
          N = phone.matches ? 260 : 560,
          pts = [];
        for (var i = 0; i < N * 4; i++) pts.push(Math.random());
        var cloud = k.buf(pts, 4),
          maskT = k.tex(0),
          beamT = k.tex(1),
          fbo = gl.createFramebuffer();
        var m = document.createElement('canvas');
        m.width = 256;
        m.height = Math.round((256 * img.naturalHeight) / img.naturalWidth);
        m.getContext('2d').drawImage(img, 0, 0, m.width, m.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, maskT);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        cv.className = 'projector';
        cv.setAttribute('aria-hidden', 'true');
        wrap.insertBefore(cv, $('.frame', wrap));
        wrap.classList.add('projecting');
        var W,
          H,
          X,
          Y,
          S,
          D,
          rw,
          rh,
          x = 0,
          y = 0,
          tx = 0,
          ty = 0,
          T = 40,
          lamp = calm ? 1 : 0,
          raf = 0,
          last = 0,
          seen = false;
        function measure() {
          if (S === wrap.offsetWidth) return;
          S = wrap.offsetWidth;
          W = cv.offsetWidth;
          H = cv.offsetHeight;
          X = (W - S) / 2;
          Y = H / 2 - wrap.offsetHeight * 0.42;
          D = Math.min(devicePixelRatio || 1, 1.5, 1900 / W);
          cv.width = Math.round(W * D);
          cv.height = Math.round(H * D);
          rw = Math.round(W / 3);
          rh = Math.round(H / 3);
          gl.activeTexture(gl.TEXTURE1);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, beamT, 0);
        }
        function draw() {
          /* the lamp rests where its light falls evenly left and right of the portrait and only follows the phone or the mouse; .17 is half the width of the head */
          var h = img.offsetHeight,
            lx = X + S * (0.51 + x * 0.17),
            ly = Y + h * (0.4 + y * 0.1),
            peek = Math.pow(Math.min(1, Math.abs(x)), 3);
          function set(g) {
            var u = g.u;
            gl.useProgram(g.p);
            gl.uniform2f(u.R, W, H);
            gl.uniform2f(u.L, lx, ly);
            gl.uniform4f(u.B, X, Y, S, h);
            gl.uniform1f(u.T, T);
            gl.uniform1f(u.K, lamp * (0.97 + 0.03 * Math.sin(T * 17) * Math.sin(T * 7.3)));
            gl.uniform2f(u.P || null, x, y);
            gl.uniform1f(u.Q || null, peek);
            gl.uniform1f(u.D || null, D);
            gl.uniform1f(u.F || null, phone.matches ? 0.85 : 0);
            gl.uniform1i(u.M || null, 0);
            gl.uniform1i(u.A || null, 1);
          }
          gl.disable(gl.BLEND);
          gl.bindVertexArray(quad);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.viewport(0, 0, rw, rh);
          set(beam);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, cv.width, cv.height);
          set(look);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
          gl.bindVertexArray(cloud);
          set(dust);
          gl.drawArrays(gl.POINTS, 0, N);
        }
        function frame(now) {
          raf = 0;
          if (!seen || document.hidden) return;
          var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
          last = now;
          T += dt;
          if (lamp < 1 && wrap.classList.contains('sharp')) lamp = Math.min(1, lamp + dt / 1.8);
          var e = 1 - Math.exp(-dt * (leaning ? 5 : 2.2));
          x += (tx - x) * e;
          y += (ty - y) * e;
          draw();
          raf = requestAnimationFrame(frame);
        }
        function go() {
          if (!raf && !calm) {
            last = performance.now();
            raf = requestAnimationFrame(frame);
          }
        }
        measure();
        if (calm) draw();
        new ResizeObserver(function () {
          measure();
          if (calm) draw();
        }).observe(wrap);
        new IntersectionObserver(function (es) {
          seen = es[es.length - 1].isIntersecting;
          if (seen) go();
        }).observe(cv);
        document.addEventListener('visibilitychange', go);
        leans.push(function (lx, ly) {
          tx = lx * 0.55;
          ty = ly * 0.7;
        });
        if (fine && !calm)
          addEventListener(
            'pointermove',
            function (ev) {
              if (ev.pointerType === 'mouse') {
                tx = ((ev.clientX / innerWidth) * 2 - 1) * 0.8;
                ty = (ev.clientY / innerHeight) * 2 - 1;
              }
            },
            { passive: true },
          );
        cv.addEventListener('webglcontextlost', function () {
          cancelAnimationFrame(raf);
          raf = 1;
          cv.remove();
          wrap.classList.remove('projecting');
        });
      }
      once([wrap], 0, '600px 0px', function () {
        img
          .decode()
          .then(build)
          .catch(function () {});
      });
    })();
  } catch (e) {}

  /* autofocus brackets */
  if (fine && !calm) {
    var af = document.createElement('div'),
      cur = null,
      want = [0, 0, 0, 0],
      on = null,
      busy = 0;
    af.id = 'af';
    af.setAttribute('aria-hidden', 'true');
    af.innerHTML = CORNERS;
    document.body.appendChild(af);
    var step = function () {
      if (on) {
        var r = on.getBoundingClientRect();
        want = [r.left - 7, r.top - 7, r.width + 14, r.height + 14];
      }
      var far = 0;
      cur = cur || want.slice();
      for (var i = 0; i < 4; i++) {
        var d = want[i] - cur[i];
        cur[i] += d * 0.24;
        far += Math.abs(d);
      }
      af.style.transform = 'translate3d(' + cur[0].toFixed(1) + 'px,' + cur[1].toFixed(1) + 'px,0)';
      af.style.width = cur[2].toFixed(1) + 'px';
      af.style.height = cur[3].toFixed(1) + 'px';
      busy = far > 0.4 ? requestAnimationFrame(step) : 0;
    };
    addEventListener(
      'pointermove',
      function (e) {
        if (e.pointerType !== 'mouse') return;
        var t = e.target.closest && e.target.closest('a,button:enabled');
        on = t && t.getBoundingClientRect().width < 640 ? t : null;
        af.classList.add('on');
        af.classList.toggle('lock', !!on);
        if (!on) want = [e.clientX - 22, e.clientY - 22, 44, 44];
        if (!busy) busy = requestAnimationFrame(step);
      },
      { passive: true },
    );
    addEventListener(
      'scroll',
      function () {
        if (on && !busy) busy = requestAnimationFrame(step);
      },
      { passive: true },
    );
    document.addEventListener('mouseleave', function () {
      af.classList.remove('on');
    });
  }
  /* the gate and the lost page end here */
  if (!$('.pkg-deck')) return;

  /* ---- package cards: the edge light, and on phones a row to swipe, seen through a window as tall as the card in front. An iPhone stops a glide dead, between two cards, when anything around it changes size, so the window waits until the card has landed ---- */
  (function () {
    var cards = all('.pkg-card'),
      deck = $('.pkg-deck'),
      dots = $('.deck-dots'),
      win = document.createElement('div'),
      mids = [],
      at = -1,
      width = 0,
      moving = false,
      idle = 0,
      finger = false,
      FIRST = 'authority';
    win.className = 'pkg-window';
    deck.before(win);
    win.append(deck);
    cards.forEach(function (c) {
      var b = c.appendChild(document.createElement('div'));
      b.className = 'brackets';
      b.setAttribute('aria-hidden', 'true');
      b.innerHTML = CORNERS;
      dots.appendChild(document.createElement('span')).className = 'deck-dot';
    });
    once(cards, 0.08, '0px 0px 120px', function (c) {
      setTimeout(
        function () {
          c.classList.add('visible');
        },
        Math.min(cards.indexOf(c), 2) * 90,
      );
    });
    function closed(c) {
      return c.offsetHeight - $('.pkg-expand', c).offsetHeight;
    }
    function height(smooth) {
      if (!phone.matches || at < 0) return;
      var s = getComputedStyle(deck);
      win.style.transition = smooth && !calm ? 'height .5s var(--ease)' : 'none';
      win.style.height = cards[at].offsetHeight + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + 'px';
    }
    /* size and brightness follow the finger, one card's width from the middle is the far end. Nothing here may repaint a card: moving the edge light as well cost an iPhone every third frame */
    function track() {
      if (!phone.matches) return;
      var mid = deck.scrollLeft + deck.clientWidth / 2,
        best = 0;
      cards.forEach(function (c, i) {
        var far = Math.abs(mids[i] - mid),
          a = Math.min(1, far / c.offsetWidth);
        if (far < Math.abs(mids[best] - mid)) best = i;
        c.style.opacity = 1 - a * 0.5;
        if (!calm) c.style.transform = 'scale(' + (1 - a * 0.07).toFixed(4) + ')';
      });
      if (best === at) return;
      at = best;
      cards.forEach(function (c, i) {
        c.classList.toggle('on', i === best);
        dots.children[i].classList.toggle('on', i === best);
      });
    }
    /* the symbols on the card move only while it rests: redrawn mid-swipe they cost frames */
    function land(yes) {
      cards.forEach(function (c, i) {
        c.classList.toggle('landed', yes && i === at);
      });
    }
    /* a new swipe may catch the window still growing: it holds until the row rests again */
    function move() {
      if (!moving) {
        moving = true;
        land(false);
        win.style.height = win.offsetHeight + 'px';
        win.style.transition = 'none';
      }
      track();
    }
    function rest() {
      var x = mids[at] - deck.clientWidth / 2;
      if (!phone.matches) return;
      if (Math.abs(deck.scrollLeft - x) > 2) return deck.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' });
      moving = false;
      land(true);
      height(true);
    }
    function arrange() {
      var keep =
          at < 0
            ? cards.findIndex(function (c) {
                return c.dataset.tier === FIRST;
              })
            : at,
        short = cards.filter(function (c) {
          return c.dataset.tier !== 'ultimate';
        });
      cards.forEach(function (c) {
        c.style.minHeight = '';
      });
      win.style.height = '';
      if (!phone.matches) {
        cards.forEach(function (c) {
          c.classList.remove('on', 'landed');
          c.style.opacity = c.style.transform = '';
        });
        return;
      }
      var tall = Math.max.apply(null, short.map(closed));
      short.forEach(function (c) {
        c.style.minHeight = tall + 'px';
      });
      mids = cards.map(function (c) {
        return c.offsetLeft + c.offsetWidth / 2;
      });
      deck.scrollLeft = mids[keep] - deck.clientWidth / 2;
      at = -1;
      track();
      land(true);
      height(false);
    }
    function again() {
      if (innerWidth !== width) {
        width = innerWidth;
        arrange();
      }
    }
    again();
    addEventListener('resize', again);
    if (document.fonts) document.fonts.ready.then(arrange);
    deck.addEventListener('scroll', move, { passive: true });
    if ('onscrollend' in window) deck.addEventListener('scrollend', rest);
    else {
      var soon = function () {
        clearTimeout(idle);
        if (!finger) idle = setTimeout(rest, 180);
      };
      deck.addEventListener('scroll', soon, { passive: true });
      ['touchstart', 'touchend', 'touchcancel'].forEach(function (n) {
        deck.addEventListener(
          n,
          function () {
            finger = n === 'touchstart';
            soon();
          },
          { passive: true },
        );
      });
    }
    var size = new ResizeObserver(function () {
      height(false);
    });
    cards.forEach(function (c) {
      size.observe(c);
    });

    /* first look on a phone: the row sways left, right and settles, so it is plain that it can be swiped. A finger takes over: the lean melts away under it, the swipe itself is never touched */
    if (!calm)
      onstage(function () {
        once([deck], 0, '0px 0px -50% 0px', function () {
          setTimeout(function () {
            if (!phone.matches || cards[at].dataset.tier !== FIRST) return;
            var sway = deck.animate(
              { translate: ['0px', '-56px', '40px', '0px'], offset: [0, 0.34, 0.7, 1], easing: 'cubic-bezier(.45,0,.3,1)' },
              1900,
            );
            deck.addEventListener(
              'scroll',
              function () {
                if (sway.playState !== 'running') return;
                var lean = getComputedStyle(deck).translate;
                sway.cancel();
                deck.animate({ translate: [lean, '0px'] }, { duration: 300, easing: 'ease-out' });
              },
              { passive: true, once: true },
            );
          }, 700);
        });
      });

    /* details: one card open at a time */
    cards.forEach(function (c) {
      var b = $('.btn-details', c);
      b.dataset.more = b.textContent;
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') !== 'true';
        cards.forEach(function (o) {
          var on = o === c && open,
            x = $('.btn-details', o);
          $('.pkg-expand', o).classList.toggle('open', on);
          x.setAttribute('aria-expanded', on);
          x.textContent = on ? x.dataset.less : x.dataset.more;
        });
      });
    });

    if (!fine || calm) return;
    cards.forEach(function (c) {
      c.addEventListener(
        'pointermove',
        framed(function (e) {
          if (e.pointerType !== 'mouse' || phone.matches || !c.matches(':hover')) return;
          var r = c.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5;
          c.style.transition = 'none';
          c.style.transform = 'perspective(900px) rotateX(' + (y * 9).toFixed(2) + 'deg) rotateY(' + (x * -9).toFixed(2) + 'deg) translateY(-6px)';
        }),
      );
      c.addEventListener('pointerleave', function () {
        if (!phone.matches) c.style.transition = c.style.transform = '';
      });
    });
    all('.btn-book,.btn-addon,.social-link').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = b.getBoundingClientRect(),
          x = e.clientX - r.left - r.width / 2,
          y = e.clientY - r.top - r.height / 2,
          k = 0.42 * Math.max(0, 1 - Math.hypot(x, y) / 90);
        b.style.transform = 'translate(' + (x * k).toFixed(1) + 'px,' + (y * k).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () {
        b.style.transform = '';
      });
    });
  })();

  /* ---- before and after: a line of light develops the photo once, then stands in the middle to be dragged ---- */
  var PATH = [
    [0, 100],
    [0.5, 100],
    [2.5, 3],
    [3.2, 3],
    [4.4, 50],
  ];
  function wiper(box) {
    var range = $('input', box),
      shots = [].slice.call(box.querySelectorAll('img')),
      run = 0,
      turn = 0,
      from = null,
      held = false;
    function set(x) {
      box.style.setProperty('--x', x.toFixed(2));
      range.value = x;
    }
    function rest() {
      turn++;
      cancelAnimationFrame(run);
      box.classList.remove('sweeping');
    }
    /* 'after' starts fully clipped, and browsers never fetch a lazy photo they count as unseen */
    function fetch() {
      shots.forEach(function (i) {
        i.loading = 'eager';
      });
    }
    function play() {
      fetch();
      rest();
      if (calm) {
        set(50);
        return;
      }
      set(100);
      box.classList.add('sweeping');
      var mine = turn;
      Promise.all(
        shots.map(function (i) {
          return i.decode();
        }),
      ).then(
        function () {
          if (mine !== turn) return;
          var start = performance.now();
          (function step() {
            var t = (performance.now() - start) / 1000,
              i = 1;
            while (i < PATH.length - 1 && t > PATH[i][0]) i++;
            var a = PATH[i - 1],
              b = PATH[i],
              k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
            set(a[1] + (b[1] - a[1]) * (k * k * (3 - 2 * k)));
            if (t < PATH[PATH.length - 1][0]) run = requestAnimationFrame(step);
            else box.classList.remove('sweeping');
          })();
        },
        function () {
          if (mine === turn) {
            rest();
            set(50);
          }
        },
      );
    }
    function drag(e) {
      var r = box.getBoundingClientRect();
      set(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    }
    function grab(e) {
      rest();
      held = true;
      box.setPointerCapture(e.pointerId);
      drag(e);
    }
    /* a finger that lands on the photo may only be scrolling past: the line waits for a sideways move or a tap */
    box.addEventListener('pointerdown', function (e) {
      from = e;
      held = false;
      if (e.pointerType !== 'touch') grab(e);
    });
    box.addEventListener('pointermove', function (e) {
      if (held) drag(e);
      else if (from && Math.abs(e.clientX - from.clientX) > Math.max(4, Math.abs(e.clientY - from.clientY))) grab(e);
    });
    box.addEventListener('pointerup', function (e) {
      if (from && !held) {
        rest();
        drag(e);
      }
      from = null;
      held = false;
    });
    box.addEventListener('pointercancel', function () {
      from = null;
      held = false;
    });
    range.addEventListener('input', function () {
      var x = +range.value;
      rest();
      set(x);
    });
    return { box: box, fetch: fetch, play: play, rest: rest };
  }
  var shown = wiper($('.addon-card .wipe'));
  onstage(function () {
    once([shown.box], 0.5, '0px', shown.play);
  });

  /* ---- booking window: the card, opened. Packages with photos first show what retouching does; the retouching card first asks which package it is for ---- */
  (function () {
    var win = $('#booking'),
      agree = $('#mAgree'),
      up = $('#mUpgrade'),
      extra = $('#mExtra'),
      only = $('.assign-only', win),
      retouch = $('#addon-retouch'),
      PAY = 'https://pay.sumup.com/r/s/';
    /* one SumUp link for package and retouching together, its amount lives in SumUp. Names and prices shown here are read from the cards on the page,
   so a new price goes there (and in the sentence inside the package card that mentions it) */
    var UP = { essential: 'QFHCYD1N', authority: 'Q57OWUK3', showcase: 'Q68ZT3JH' };
    /* the number in '430 CHF' or '+119 CHF' */
    function chf(e) {
      return +e.textContent.replace(/\D/g, '');
    }
    var plus = chf($('.addon-price', retouch)),
      tier,
      link,
      down,
      wipe = wiper($('.wipe', win));
    /* the window itself takes the focus: Safari would ring the close button, the last thing to point at */
    function show() {
      win.showModal();
      win.focus();
    }
    function step(name, title) {
      win.dataset.step = name;
      win.setAttribute('aria-labelledby', title);
    }
    function fill(card) {
      tier = win.dataset.tier = card.dataset.tier;
      link = $('.btn-book', card).dataset.pay;
      $('.booking-photo').src = $('.pkg-thumb img', card).src;
      $('#mTier').textContent = $('.pkg-tier-name', card).textContent;
      $('#mPrice').innerHTML = $('.pkg-price', card).innerHTML;
      $('#mTag').textContent = $('.pkg-tagline', card).textContent;
      $('#mBody').innerHTML = $('.pkg-expand-inner', card).innerHTML;
    }
    function review(added) {
      var base = chf($('#mPrice')),
        total = base + plus + ' CHF';
      step('review', 'mTier');
      wipe.rest();
      extra.hidden = !added;
      if (added) extra.textContent = $('.addon-name', retouch).textContent + ' +' + plus + ' CHF';
      agree.href = added ? PAY + UP[tier] : link;
      $('#mTotal').textContent = added ? total : $('#mPrice').textContent.trim();
      up.hidden = added || !UP[tier]; /* declined, but still on offer below */
      if (!up.hidden) {
        up.href = PAY + UP[tier];
        up.textContent = up.dataset.label + ' ';
        up.appendChild(document.createElement('span')).textContent = base + ' + ' + plus + ' = ' + total;
      }
      $('.booking-scroll').scrollTop = 0;
    }
    function chosen(added) {
      review(added);
      $('.booking-scroll').focus();
    }
    all('.btn-book[data-pay]').forEach(function (b) {
      b.addEventListener('click', function () {
        fill(b.closest('.pkg-card'));
        var offer = !!UP[tier];
        if (offer) {
          $('#offerYes span').textContent = '+' + plus + ' CHF';
          step('offer', 'offerTitle');
        } else review(false);
        show();
        if (offer) wipe.play();
      });
    });
    $('#offerYes').addEventListener('click', function () {
      chosen(true);
    });
    $('#offerNo').addEventListener('click', function () {
      chosen(false);
    });

    $('strong', only).textContent = plus + ' CHF';
    Object.keys(UP).forEach(function (t) {
      var card = $('.pkg-card[data-tier=' + t + ']'),
        row = document.createElement('button'),
        base = chf($('.pkg-price', card)),
        best = $('.authority-ribbon', card);
      row.type = 'button';
      row.className = 'assign-row';
      row.dataset.tier = t;
      row.innerHTML = '<img alt="" loading="lazy"><span><b></b><small></small></span><strong></strong>';
      $('img', row).src = $('.pkg-thumb img', card).src;
      $('b', row).textContent = $('.pkg-tier-name', card).textContent;
      $('small', row).textContent = base + ' + ' + plus;
      $('strong', row).textContent = base + plus + ' CHF';
      if (best) $('b', row).appendChild(document.createElement('i')).textContent = best.textContent;
      row.addEventListener('click', function () {
        fill(card);
        chosen(true);
      });
      $('.assign-list', win).appendChild(row);
    });
    $('.btn-addon', retouch).addEventListener('click', function () {
      delete win.dataset.tier;
      step('assign', 'assignTitle');
      show();
    });
    /* a drag that starts on the photo and ends outside is not a click on the backdrop */
    win.addEventListener('pointerdown', function (e) {
      down = e.target;
    });
    win.addEventListener('click', function (e) {
      if ((e.target === win && down === win) || e.target.closest('#mAgree,#mUpgrade,.assign-only')) win.close();
    });

    win.addEventListener('close', wipe.rest);
    /* the photos are fetched when the packages come near, so the window opens on them */
    /* every card's picture is there before the first swipe: left to load on sight, an iPhone can show a card without one */
    once([$('.pkg-deck')], 0, '600px', function () {
      wipe.fetch();
      all('.pkg-thumb img').forEach(function (i) {
        i.loading = 'eager';
      });
    });

    if (!calm)
      win.addEventListener(
        'pointermove',
        framed(function (e) {
          var r = win.getBoundingClientRect();
          light(win, e.clientX - r.left, e.clientY - r.top);
        }),
        { passive: true },
      );
  })();

  /* ---- language menu ---- */
  (function () {
    var box = $('#lang-switcher'),
      b = $('#lang-btn');
    function open(on) {
      box.classList.toggle('open', on);
      b.setAttribute('aria-expanded', on);
    }
    b.addEventListener('click', function () {
      open(!box.classList.contains('open'));
    });
    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) open(false);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        open(false);
        b.focus();
      }
    });
    box.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false);
    });
    all('#lang-dropdown a').forEach(function (a) {
      a.addEventListener('click', function () {
        try {
          localStorage.setItem('ic_lang', a.getAttribute('href').slice(1));
        } catch (e) {}
      });
    });
  })();

  /* ---- the page as a whole ---- */
  (function () {
    once(all('.reveal'), 0.08, '0px 0px -40px', function (e) {
      e.classList.add('visible');
    });
    once(all('.pull,.filmmaker-portrait-wrap'), 0.3, '0px', function (e) {
      e.classList.add('sharp');
    });
    var shine = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('on', e.isIntersecting);
      });
    });
    all('.shimmer').forEach(function (e) {
      shine.observe(e);
    });
    all('[data-year]').forEach(function (e) {
      var y = new Date().getFullYear();
      if (y > +e.textContent) e.textContent = y;
    });

    var bar = $('#scrollProgress'),
      strip = $('#filmStrip'),
      dock = $('.dock'),
      dots = all('.nav-dot'),
      secs = dots.map(function (d) {
        return $(d.getAttribute('href'));
      }),
      glass = all('.lit:not(dialog)'),
      pack = $('#packages'),
      foot = $('#footer'),
      hero = $('#hero');
    var scrolled = framed(function () {
      var y = scrollY,
        h = innerHeight,
        k = y / Math.max(1, root.scrollHeight - h),
        now = 0,
        p = pack.getBoundingClientRect(),
        end = foot.getBoundingClientRect().top < h * 0.9;
      bar.style.transform = 'scaleX(' + k + ')';
      strip.style.transform = 'translateY(' + -k * 50 + '%)';
      secs.forEach(function (s, i) {
        if (s.getBoundingClientRect().top <= h / 2) now = i;
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === now);
        if (i === now) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      dock.classList.toggle('away', y < h * 0.6 || end);
      dock.classList.toggle('show', y >= h * 0.6 && !end && (p.bottom < h * 0.4 || p.top > h * 0.8));
      if (calm) return;
      if (!phone.matches && y < h * 1.5) {
        hero.style.transform = 'translateY(' + y * 0.18 + 'px)';
        hero.style.opacity = Math.max(0, 1 - (y / h) * 0.85);
      } else hero.style.transform = hero.style.opacity = '';
      if (!fine)
        glass.forEach(function (g) {
          var r = g.getBoundingClientRect();
          if (r.bottom > 0 && r.top < h) light(g, r.width * (0.05 + 0.9 * (1 - r.top / h)), -10);
        });
    });
    addEventListener('scroll', scrolled, { passive: true });
    addEventListener('resize', scrolled);
    scrolled();
    if (fine && !calm)
      addEventListener(
        'pointermove',
        framed(function (e) {
          if (e.pointerType !== 'mouse') return;
          glass.concat(phone.matches ? [] : all('.pkg-card')).forEach(function (g) {
            var r = g.getBoundingClientRect();
            if (r.bottom > -200 && r.top < innerHeight + 200) light(g, e.clientX - r.left, e.clientY - r.top);
          });
          swing((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        }),
        { passive: true },
      );
    function swing(x, y) {
      var w = $('.filmmaker-portrait-wrap');
      w.style.setProperty('--tilt-x', (y * -4.5).toFixed(2) + 'deg');
      w.style.setProperty('--tilt-y', (x * 6).toFixed(2) + 'deg');
    }
    leans.push(swing);

    /* camera readouts: the settings change with the section, the clock runs while it can be seen */
    var hud = $('#exposureHud'),
      ISO = {
        hero: 'ISO 400 · ƒ/1.4 · 1/60',
        packages: 'ISO 800 · ƒ/2.8 · 1/125',
        addons: 'ISO 1600 · ƒ/4.0 · 1/250',
        social: 'ISO 3200 · ƒ/1.8 · 1/30',
      };
    var set = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && ISO[e.target.dataset.section]) hud.textContent = ISO[e.target.dataset.section];
        });
      },
      { threshold: 0.15 },
    );
    all('[data-section]').forEach(function (s) {
      set.observe(s);
    });
    if (calm) return;
    var clock = $('#timecode'),
      t0 = performance.now(),
      tick = 0;
    function two(n) {
      return String(Math.floor(n)).padStart(2, '0');
    }
    new IntersectionObserver(function (e) {
      clearInterval(tick);
      if (e[e.length - 1].isIntersecting)
        tick = setInterval(function () {
          if (document.hidden) return;
          var s = (performance.now() - t0) / 1000;
          clock.textContent = [two(s / 3600), two((s / 60) % 60), two(s % 60), two((s % 1) * 24)].join(':');
        }, 42);
    }).observe(clock);

    /* lights out of focus behind the page; the near ones move faster than the far ones */
    var cv = $('#bokeh'),
      c = cv.getContext('2d'),
      n = phone.matches ? 14 : 30,
      dot = document.createElement('canvas'),
      d = dot.getContext('2d'),
      orbs = [],
      W,
      H,
      id = 0,
      was = 0;
    dot.width = dot.height = 128;
    for (var i = 0; i < 6; i++) d.lineTo(64 + 58 * Math.cos((i * Math.PI) / 3), 64 + 58 * Math.sin((i * Math.PI) / 3));
    d.closePath();
    d.lineJoin = 'round';
    var g = d.createRadialGradient(64, 64, 8, 64, 64, 62);
    g.addColorStop(0, 'rgba(212,165,60,.42)');
    g.addColorStop(0.8, 'rgba(230,185,85,.62)');
    g.addColorStop(1, 'rgba(255,220,140,.9)');
    d.fillStyle = g;
    d.shadowColor = 'rgba(230,180,80,.7)';
    d.shadowBlur = 5;
    d.fill();
    for (i = 0; i < n; i++) {
      var z = Math.random();
      orbs.push({ x: Math.random(), y: Math.random(), z: z, r: 5 + z * z * 40, a: 0.16 - z * 0.11, p: Math.random() * 7 });
    }
    function fit() {
      W = cv.width = innerWidth;
      H = cv.height = innerHeight;
    }
    function paint(t) {
      id = 0;
      if (document.hidden || (scrollY < innerHeight * 0.15 && !phone.matches)) return;
      if (t - was > 30) {
        was = t;
        c.clearRect(0, 0, W, H);
        orbs.forEach(function (o) {
          var span = H + 140,
            y = ((((o.y * span - t * 0.004 * (0.4 + o.z) - scrollY * (0.05 + o.z * 0.22)) % span) + span) % span) - 70;
          c.globalAlpha = o.a * (0.55 + 0.45 * Math.sin(t * 0.0006 + o.p));
          c.drawImage(dot, o.x * W + Math.sin(t * 0.0001 + o.p) * 26 - o.r, y - o.r, o.r * 2, o.r * 2);
        });
      }
      id = requestAnimationFrame(paint);
    }
    function wake() {
      if (!id) id = requestAnimationFrame(paint);
    }
    fit();
    addEventListener('resize', fit);
    addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    wake();
  })();
})();
