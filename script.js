const DURATION = 0.8;      
const SMOOTHNESS = 1;      
const CELLS_PER_ROW = 12;  

const box = document.querySelector('.preview');
const canvas = box.querySelector('canvas');
const ctx = canvas.getContext('2d');
const frame = document.createElement('canvas');   
const frameCtx = frame.getContext('2d');

const cells = [];
let video = null;      


const W = box.offsetWidth;
const H = box.offsetHeight;
const dpr = window.devicePixelRatio || 1;

canvas.width = frame.width = Math.round(W * dpr);
canvas.height = frame.height = Math.round(H * dpr);
frameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);   

const size = canvas.width / CELLS_PER_ROW;  
const rows = Math.ceil(canvas.height / size);
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < CELLS_PER_ROW; col++) {
    cells.push({ x: col * size, y: row * size, size, alpha: 0 });
  }
}


const step = DURATION / (cells.length - 1 + SMOOTHNESS);

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!video || video.readyState < 2) return;

  const scale = Math.max(W / video.videoWidth, H / video.videoHeight);
  const dw = video.videoWidth * scale;
  const dh = video.videoHeight * scale;
  frameCtx.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);

  for (const cell of cells) {
    if (cell.alpha <= 0) continue;
    ctx.globalAlpha = cell.alpha;
    ctx.drawImage(frame, cell.x, cell.y, cell.size, cell.size,
                         cell.x, cell.y, cell.size, cell.size);
  }
}


function loop() {
  draw();
  requestAnimationFrame(loop);  
}

loop(); 


const moveX = gsap.quickTo(box, 'x', { duration: 0.5, ease: 'power3' });
const moveY = gsap.quickTo(box, 'y', { duration: 0.5, ease: 'power3' });

window.addEventListener('mousemove', e => {
  moveX(e.clientX - W / 2);
  moveY(e.clientY - H / 2);
});


gsap.utils.toArray('.pixel-text').forEach(el => {
  const clip = document.createElement('video');
  clip.src = el.dataset.video;
  clip.muted = true;
  clip.loop = true;
  clip.playsInline = true;
  clip.preload = 'auto';

  el.addEventListener('mouseenter', e => {
    video = clip;
    clip.currentTime = 0;
    clip.play();

    gsap.set(box, { x: e.clientX - W / 2, y: e.clientY - H / 2 });   


    gsap.fromTo(cells, { alpha: 0 }, {
      alpha: 1,
      duration: SMOOTHNESS * step,
      ease: 'none',
      stagger: { each: step, from: 'random' },
      overwrite: true,
    });
  });

  el.addEventListener('mouseleave', () => {
    gsap.set(cells, { alpha: 0, overwrite: true }); 
  });
});