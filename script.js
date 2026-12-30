// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Sparkle cursor trail
const canvas = document.getElementById('sparkle-canvas');
const finePointer = window.matchMedia('(pointer: fine)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && finePointer && !reduceMotion) {
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  const particles = [];
  const COLORS = ['#EE84B5', '#C9A7E8', '#C7F36B', '#F6E9F4', '#8B7F9E'];
  const SHAPES = ['✦', '✧', '★', '·', '♡'];

  window.addEventListener('mousemove', e => {
    for (let k = 0; k < 3; k++) {
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.5) * 2.5 - 1,
        life: 1,
        decay: 0.025 + Math.random() * 0.03,
        size: 10 + Math.random() * 10,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      });
    }
  });

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) { particles.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.font = `${p.size}px serif`;
      ctx.fillText(p.shape, p.x - p.size / 2, p.y + p.size / 3);
      ctx.restore();
    }

    requestAnimationFrame(animate);
  }

  animate();
} else if (canvas) {
  canvas.style.display = 'none';
}

// Latest posts preview
const blogPreviewList = document.getElementById('blog-preview-list');
const PREVIEW_POST_COUNT = 3;

if (blogPreviewList && typeof posts !== 'undefined') {
  const latestPosts = [...posts]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, PREVIEW_POST_COUNT);

  blogPreviewList.innerHTML = latestPosts.map(post => `
    <article class="index-row">
      <p class="index-date">${post.date.slice(0, 4)}</p>
      <div class="index-body">
        <h3 class="index-title">${post.title}</h3>
      </div>
    </article>
  `).join('');
}
