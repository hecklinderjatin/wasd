import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  ViewChild,
  inject
} from '@angular/core';
import { Renderer, Program, Mesh, Color, Triangle } from 'ogl';

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision mediump float;

varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform float uScale;
uniform vec2 uGridMul;
uniform float uDigitSize;
uniform float uScanlineIntensity;
uniform float uGlitchAmount;
uniform float uFlickerAmount;
uniform float uNoiseAmp;
uniform float uChromaticAberration;
uniform float uCurvature;
uniform vec3 uTint;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform float uUseMouse;
uniform float uPageLoadProgress;
uniform float uUsePageLoadAnimation;
uniform float uBrightness;

float time;

float hash21(vec2 p) {
  p = fract(p * 234.56);
  p += dot(p, p + 34.56);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  return sin(p.x * 10.0) * sin(p.y * (3.0 + sin(time * 0.09))) + 0.2;
}

mat2 rotate(float angle) { float c = cos(angle); float s = sin(angle); return mat2(c, -s, s, c); }

float fbm(vec2 p) {
  p *= 1.1;
  float f = 0.0;
  float amp = 0.5 * uNoiseAmp;
  f += amp * noise(p); p = rotate(time * 0.02) * p * 2.0; amp *= 0.454545;
  f += amp * noise(p); p = rotate(time * 0.02) * p * 2.0; amp *= 0.454545;
  f += amp * noise(p);
  return f;
}

float pattern(vec2 p, out vec2 q, out vec2 r) {
  q = vec2(fbm(p + vec2(1.0)), fbm(rotate(0.1 * time) * p + vec2(1.0)));
  r = vec2(fbm(rotate(0.1) * q), fbm(q));
  return fbm(p + r);
}

float digit(vec2 p) {
  vec2 grid = uGridMul * 15.0;
  vec2 s = floor(p * grid) / grid;
  p *= grid;
  vec2 q, r;
  float intensity = pattern(s * 0.1, q, r) * 1.3 - 0.03;
  if (uUseMouse > 0.5) {
    vec2 mouseWorld = uMouse * uScale;
    float distanceToMouse = distance(s, mouseWorld);
    float influence = exp(-distanceToMouse * 8.0) * uMouseStrength * 10.0;
    intensity += influence + sin(distanceToMouse * 20.0 - iTime * 5.0) * 0.1 * influence;
  }
  if (uUsePageLoadAnimation > 0.5) {
    float randomCell = fract(sin(dot(s, vec2(12.9898, 78.233))) * 43758.5453);
    intensity *= smoothstep(0.0, 1.0, clamp((uPageLoadProgress - randomCell * 0.8) / 0.2, 0.0, 1.0));
  }
  p = fract(p) * uDigitSize;
  vec2 px = vec2(p.x * 5.0, (1.0 - p.y) * 5.0);
  float x = fract(px.x), y = fract(px.y);
  float i = floor(px.y) - 2.0, j = floor(px.x) - 2.0;
  float threshold = (i * i + j * j) * 0.0625;
  float on = step(0.1, intensity - threshold);
  return on * (0.2 + y * 0.8) * (0.75 + x * 0.25);
}

float onOff(float a, float b, float c) { return step(c, sin(iTime + a * cos(iTime * b))) * uFlickerAmount; }
float displace(vec2 look) {
  float y = look.y - mod(iTime * 0.25, 1.0);
  float window = 1.0 / (1.0 + 50.0 * y * y);
  return sin(look.y * 20.0 + iTime) * 0.0125 * onOff(4.0, 2.0, 0.8) * (1.0 + cos(iTime * 60.0)) * window;
}

vec3 getColor(vec2 p) {
  float bar = (step(mod(p.y + time * 20.0, 1.0), 0.2) * 0.4 + 1.0) * uScanlineIntensity;
  float displacement = displace(p);
  p.x += displacement * uGlitchAmount;
  float middle = digit(p);
  float off = 0.002;
  float sum = digit(p + vec2(-off, -off)) + digit(p + vec2(0.0, -off)) + digit(p + vec2(off, -off)) +
              digit(p + vec2(-off, 0.0)) + digit(p) + digit(p + vec2(off, 0.0)) +
              digit(p + vec2(-off, off)) + digit(p + vec2(0.0, off)) + digit(p + vec2(off, off));
  return vec3(0.9) * middle + sum * 0.1 * vec3(bar);
}

vec2 barrel(vec2 uv) {
  vec2 c = uv * 2.0 - 1.0;
  c *= 1.0 + uCurvature * dot(c, c);
  return c * 0.5 + 0.5;
}

void main() {
  time = iTime * 0.333333;
  vec2 uv = vUv;
  if (uCurvature != 0.0) uv = barrel(uv);
  vec2 p = uv * uScale;
  vec3 col = getColor(p);
  if (uChromaticAberration != 0.0) {
    vec2 ca = vec2(uChromaticAberration) / iResolution.xy;
    col.r = getColor(p + ca).r;
    col.b = getColor(p - ca).b;
  }
  col *= uTint * uBrightness;
  col += vec3(0.002, 0.008, 0.02);
  gl_FragColor = vec4(col, 1.0);
}
`;

@Component({
  selector: 'app-faulty-terminal',
  standalone: true,
  template: '<div #mount class="faulty-terminal-container" aria-hidden="true"></div>',
  styles: [`
    :host { display: block; position: absolute; inset: 0; pointer-events: none; }
    .faulty-terminal-container { width: 100%; height: 100%; overflow: hidden; }
    canvas { display: block; width: 100%; height: 100%; }
  `]
})
export class FaultyTerminalComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mount', { static: true }) mount!: ElementRef<HTMLDivElement>;
  @Input() tint = '#4DA3FF';
  @Input() brightness = 0.8;
  @Input() scale = 1.15;
  @Input() gridMul: [number, number] = [2, 1];
  @Input() digitSize = 1.5;
  @Input() timeScale = 0.3;
  @Input() scanlineIntensity = 0.35;
  @Input() glitchAmount = 1;
  @Input() flickerAmount = 1;
  @Input() noiseAmp = 1;
  @Input() chromaticAberration = 0;
  @Input() curvature = 0.15;
  @Input() mouseStrength = 0.2;
  @Input() pageLoadAnimation = true;
  @Input() pause = false;
  @Input() mouseReact = true;

  private zone = inject(NgZone);
  private frame = 0;
  private renderer: any;
  private resizeObserver?: ResizeObserver;
  private mouse = new Float32Array([0.5, 0.5]);
  private smoothMouse = new Float32Array([0.5, 0.5]);
  private loadStart = 0;
  private onMouseMove = (event: MouseEvent) => {
    const rect = this.mount.nativeElement.getBoundingClientRect();
    this.mouse[0] = (event.clientX - rect.left) / rect.width;
    this.mouse[1] = 1 - (event.clientY - rect.top) / rect.height;
  };

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => this.init());
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    this.mount.nativeElement.removeEventListener('mousemove', this.onMouseMove);
    const gl = this.renderer?.gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private init(): void {
    const container = this.mount.nativeElement;
    const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2) });
    this.renderer = renderer;
    const gl = renderer.gl;
    const tint = this.hexToRgb(this.tint);
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new Color(1, 1, 1) },
        uScale: { value: this.scale },
        uGridMul: { value: new Float32Array(this.gridMul) },
        uDigitSize: { value: this.digitSize },
        uScanlineIntensity: { value: this.scanlineIntensity },
        uGlitchAmount: { value: this.glitchAmount },
        uFlickerAmount: { value: this.flickerAmount },
        uNoiseAmp: { value: this.noiseAmp },
        uChromaticAberration: { value: this.chromaticAberration },
        uCurvature: { value: this.curvature },
        uTint: { value: new Color(tint[0], tint[1], tint[2]) },
        uMouse: { value: this.mouse },
        uMouseStrength: { value: this.mouseStrength },
        uUseMouse: { value: this.mouseReact ? 1 : 0 },
        uPageLoadProgress: { value: this.pageLoadAnimation ? 0 : 1 },
        uUsePageLoadAnimation: { value: this.pageLoadAnimation ? 1 : 0 },
        uBrightness: { value: this.brightness }
      }
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      renderer.setSize(container.offsetWidth, container.offsetHeight);
      program.uniforms['iResolution'].value = new Color(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height);
    };
    this.resizeObserver = new ResizeObserver(resize);
    this.resizeObserver.observe(container);
    resize();
    if (this.mouseReact) container.addEventListener('mousemove', this.onMouseMove);
    container.appendChild(gl.canvas);

    const render = (time: number) => {
      if (!this.loadStart) this.loadStart = time;
      if (!this.pause) program.uniforms['iTime'].value = time * 0.001 * this.timeScale;
      if (this.pageLoadAnimation) {
        program.uniforms['uPageLoadProgress'].value = Math.min((time - this.loadStart) / 1800, 1);
      }
      if (this.mouseReact) {
        this.smoothMouse[0] += (this.mouse[0] - this.smoothMouse[0]) * 0.08;
        this.smoothMouse[1] += (this.mouse[1] - this.smoothMouse[1]) * 0.08;
        const mouseUniform = program.uniforms['uMouse'].value as Float32Array;
        mouseUniform[0] = this.smoothMouse[0];
        mouseUniform[1] = this.smoothMouse[1];
      }
      renderer.render({ scene: mesh });
      this.frame = requestAnimationFrame(render);
    };
    this.frame = requestAnimationFrame(render);
  }

  private hexToRgb(hex: string): [number, number, number] {
    let value = hex.replace('#', '').trim();
    if (value.length === 3) value = value.split('').map(char => char + char).join('');
    const number = parseInt(value.slice(0, 6), 16);
    return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
  }
}
