let t = 0;
let pg;

const AURORA_PALETTES = [
  [[0,255,120],   [0,200,180],  [80,255,200], [0,180,255]],
  [[180,0,255],   [255,0,180],  [120,0,200],  [200,80,255]],
  [[0,150,255],   [0,220,255],  [80,180,255], [0,100,200]],
  [[255,150,0],   [255,200,50], [200,100,0],  [255,180,80]],
];

let palIndex = 0;
let nextPalIndex = 1;
let palBlend = 0;
let starField = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(RGB, 255);
  noStroke();
  pg = createGraphics(floor(width / 5), floor(height / 5));

  for (let i = 0; i < 180; i++) {
    starField.push({
      x: random(width),
      y: random(height),
      size: random(0.8, 3.5),
      phase: random(TWO_PI),
      speed: random(0.12, 0.4),
    });
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  pg = createGraphics(floor(width / 3), floor(height / 3));
}

function lerpRGB(c1, c2, amt) {
  amt = constrain(amt, 0, 1);
  return [lerp(c1[0],c2[0],amt), lerp(c1[1],c2[1],amt), lerp(c1[2],c2[2],amt)];
}

function getPalCol(idx) {
  let eased = palBlend * palBlend * (3 - 2 * palBlend);
  let c1 = AURORA_PALETTES[palIndex][idx % 4];
  let c2 = AURORA_PALETTES[nextPalIndex][idx % 4];
  return lerpRGB(c1, c2, eased);
}

function draw() {
  t += 0.004;
  palBlend += 0.015;
  if (palBlend >= 1) {
    palBlend = 0;
    palIndex = nextPalIndex;
    nextPalIndex = (nextPalIndex + 1) % AURORA_PALETTES.length;
  }
  drawSky();
  drawStars();
  drawAurora();
}

function drawSky() {
  background(2, 5, 15);
}

function drawStars() {
  for (let s of starField) {
    s.phase += s.speed;
    let b = sin(s.phase) * 0.4 + 0.6;
    let nx = s.x / width;
    let dx = (nx - 0.5) * 2;
    let curveY = height * 0.35 + dx * dx * height * 0.15;

    if (s.y < curveY) { 
      fill(200, 220, 255, b * 180);
      noStroke();
      ellipse(s.x, s.y, s.size * b);
    }
  }
}

function drawAurora() {
  let W = pg.width;
  let H = pg.height;
  pg.noStroke();
  pg.clear();

  for (let x = 0; x < W; x++) {
    let nx = x / W;
    let dx = (nx - 0.5) * 2;
    let curveY = H * 0.35 + dx * dx * H * 0.15;

    for (let y = floor(curveY); y < H; y++) {
      let ny = (y - curveY) / (H - curveY);

      let n1 = noise(nx * 3 + t * 1.5, ny * 3 - t * 1.2);
      let n2 = noise(nx * 5 - t * 2.0 + 100, ny * 5 + t * 1.8 + 100);
      let n = n1 * 0.6 + n2 * 0.4;

      let intensity = map(n, 0, 1, 0.3, 1.0);
      intensity *= map(ny, 0.0, 0.2, 0.0, 1.0);

      let colT = nx * 2 + t * 1.0 + n * 3;
      let colIdx = floor(colT * 4) % 4;
      let colFrac = (colT * 4) % 1;
      let col = lerpRGB(getPalCol(colIdx), getPalCol((colIdx + 1) % 4), colFrac);

      pg.fill(col[0], col[1], col[2], intensity * 160);
      pg.rect(x, y, 1, 1);
    }
  }

  image(pg, 0, 0, width, height);
}