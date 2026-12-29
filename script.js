// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Typewriter (only runs on pages that have the #typewriter element)
const typewriterEl = document.getElementById('typewriter');

if (typewriterEl) {
  const text = 'Elle ✦';
  let i = 0;

  function type() {
    if (i < text.length) {
      typewriterEl.textContent += text[i];
      i++;
      setTimeout(type, 90 + Math.random() * 60);
    }
  }
  setTimeout(type, 700);
}

// Sparkle cursor trail
const canvas = document.getElementById('sparkle-canvas');
const ctx    = canvas.getContext('2d');

canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
});

const particles = [];
const COLORS = ['#ff69b4', '#c9a0ff', '#a8ffdc', '#fff0f9', '#ffb3de'];
const SHAPES = ['✦', '✧', '★', '·', '♡'];

let mouse = { x: -999, y: -999 };

window.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;

  for (let k = 0; k < 3; k++) {
    particles.push({
      x:     mouse.x,
      y:     mouse.y,
      vx:    (Math.random() - 0.5) * 2.5,
      vy:    (Math.random() - 0.5) * 2.5 - 1,
      life:  1,
      decay: 0.025 + Math.random() * 0.03,
      size:  10 + Math.random() * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    });
  }
});

function drawCustomCursor() {
  ctx.save();
  ctx.font = '16px serif';
  ctx.fillStyle = '#ff69b4';
  ctx.globalAlpha = 1;
  ctx.fillText('✦', mouse.x - 8, mouse.y + 6);
  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawCustomCursor();

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x    += p.vx;
    p.y    += p.vy;
    p.life -= p.decay;

    if (p.life <= 0) { particles.splice(i, 1); continue; }

    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle   = p.color;
    ctx.font        = `${p.size}px serif`;
    ctx.fillText(p.shape, p.x - p.size / 2, p.y + p.size / 3);
    ctx.restore();
  }

  requestAnimationFrame(animate);
}

animate();

// Contact form submission is handled by @formspree/ajax — see the
// initForm() call in index.html for success/error message wiring.

// Latest posts preview ("dear diary" card on the home page).
// Reads from posts.js so it stays in sync with the blog automatically.
const blogPreviewList = document.getElementById('blog-preview-list');
const PREVIEW_POST_COUNT = 3;

if (blogPreviewList && typeof posts !== 'undefined') {
  const latestPosts = [...posts]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, PREVIEW_POST_COUNT);

  blogPreviewList.innerHTML = latestPosts.map(post => `
    <div class="blog-preview-item">
      <span class="blog-preview-date">${post.date}</span>
      <span class="blog-preview-title">${post.title}</span>
    </div>
  `).join('');
}
