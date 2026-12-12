'use strict';
let airResist = 0.47;//空気抵抗係数
let mass = 0.2;//質量
let springConst = 49;//ばね定数49
const gravity = 9.8;//重力加速度
const dt = 0.0001;//微小時間
const l0 = 0.1//ばねの自然な長さ
let Y0 = 1.5;//Y初期位置
let X0 = 0;//X初期位置
let Y = Y0;
let X = X0;
let Vy = 0;
let Vx = 0;
let tPrev = 0;//計算済み時刻

//微分方程式を解いた結果
function motion(t) {
  const fastT = t * 10;
  return (0.2 + Math.exp(-0.024 * fastT)*((Y-0.2)*Math.cos(0.714*fastT) + 0.0336*(0.2-Y)*Math.sin(0.714*fastT)))*120;
}
//ｙ方向のみの微分方程式
function yposition(t) {
  if (t < tPrev) { Y = Y0; Vy = 0; tPrev = 0; }
  for (; tPrev < t; tPrev += dt) {
    const a = gravity - (airResist/mass) * Vy - (springConst/mass) * Y;
    Vy += a*dt;
    Y += Vy*dt;
  }
  return Y;
}
//x, y方向の微分方程式
function xyposition(t) {
  if (t < tPrev) { Y = Y0; Vy = 0; X = X0; Vx = 0; tPrev = 0; }
  for (; tPrev < t; tPrev += dt) {
    let round = Math.sqrt(X ** 2 + Y ** 2);
    if (round == 0) { round = 0.001; }
    const ay = gravity - (airResist/mass)*Vy - (springConst/mass)*(round-l0)*(Y/round);
    Vy += ay*dt;
    Y += Vy*dt;
    const ax = (springConst/mass)*(l0-round)*(X/round) - (airResist/mass)*Vx;
    Vx += ax*dt;
    X += Vx*dt;
  }
  return { x: X, y: Y };
}

const c = document.getElementById('c'), g = c.getContext('2d');
let t = 0, run = false, last = performance.now();
const fixed = 20;//ばね固定位置(px)
let tmpY = 0; let tmpX = 0;

function draw(now) {
  if (run) t += (now - last) / 1000;
  last = now;
  //tmpY = motion(t);
  //tmpY = yposition(t)*120;
  const {x, y} = xyposition(t); tmpX = x*120; tmpY = y*120;
  
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(c.width / 2 + tmpX, c.height / 2 + tmpY, 10, 0, Math.PI * 2);
  g.fill();

  let midpoint = (c.height / 2 + tmpY - fixed) / 5;
  let midpointx = tmpX / 5;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.arc(c.width / 2 + midpointx * i, fixed + midpoint * i, 5, 0, Math.PI * 2);
    g.fill();
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);


//初期値を入力して反映
const massSlider = document.getElementById("massSlider");
const massSliderValue = document.getElementById("massValue");
const sprConstSlider = document.getElementById("sprConstSlider");
const sprConstSliderValue = document.getElementById("sprConstValue");
const resistSlider = document.getElementById("resistSlider");
const resistSliderValue = document.getElementById("resistValue");
massSliderValue.textContent = `${mass}[kg]`;
sprConstSliderValue.textContent = `${springConst}[N/m]`;
resistSliderValue.textContent = `${airResist}[N・s/m]`;
massSlider.addEventListener("input", () => {
  let tmpmass = massSlider.value;
  mass = tmpmass / 100;
  if ((tmpmass / 10) % 10 == 0) { massSliderValue.textContent = `${mass}.0[kg]`;
  } else { massSliderValue.textContent = `${mass}[kg]`; }//整数の時.0を挿入
  t = 0;
  run = true;
});
sprConstSlider.addEventListener("input", () => {
  let tmpsprConst = sprConstSlider.value;
  springConst = tmpsprConst;
  sprConstSliderValue.textContent = `${tmpsprConst}[N/m]`;
  t = 0;
  run = true;
});
resistSlider.addEventListener("input", () => {
  let tmpresist = resistSlider.value / 100;
  airResist = tmpresist;
  resistSliderValue.textContent = `${tmpresist}[N・s/m]`;
  t = 0;
  run = true;
});



//初期位置をタッチ操作で
function getCanvasPos(e) {
  const rect = c.getBoundingClientRect();
  const touch = e.touches[0] || e.changedTouches[0];
  const scaleX = c.width / rect.width;
  const scaleY = c.height / rect.width;

  return {
    x: (touch.clientX - rect.left) * scaleX, 
    y: (touch.clientY - rect.top) * scaleY
  };
}
c.addEventListener("touchstart", (event) => {
  run = false;
  Y0 = (getCanvasPos(event).y - c.height / 2) / 120;
  X0 = (getCanvasPos(event).x - c.width / 2) / 120;
  t = 0;
  event.preventDefault();
});
c.addEventListener("touchmove", (event) => {
  Y = (getCanvasPos(event).y - c.height / 2) / 120;
  X = (getCanvasPos(event).x - c.width / 2) / 120;
  t = 0;
  event.preventDefault();
});
c.addEventListener("touchend", (event) => {
  run = true;
  t = 0;
  event.preventDefault();
})
