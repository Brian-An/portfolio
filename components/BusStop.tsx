"use client";

import { useEffect, useRef } from "react";
import {
  CAT_BLINK, CAT_CROUCH, CAT_JUMP, CAT_PAW_DOWN, CAT_PAW_UP, CAT_ROLL_A, CAT_ROLL_B, CAT_SIT,
  CAT_SLEEP_A, CAT_SLEEP_B, CAT_TAIL_UP, CAT_WALK_A, CAT_WALK_B, LED_GLYPHS, MOON, ZZZ, type Sprite,
} from "@/lib/bus-stop-sprites";

// The shelter is drawn in a 180 x 96 scene; a wider canvas extends the grass to the left of it.
const WIDTH = 180;
const HEIGHT = 96;
const GROUND = 84;
const SCALE = 2;

type Period = "morning" | "day" | "dusk" | "night";
type Surface = "ground" | "bench" | "roof";

const FEET: Record<Surface, number> = { ground: GROUND, bench: 72, roof: 46 };
const RANGE: Record<Surface, [number, number]> = { ground: [30, 172], bench: [111, 135], roof: [101, 145] };

const SKY: Record<Period, string> = { morning: "#f2dccb", day: "#d9e6e8", dusk: "#efc29a", night: "#39405e" };
const CAT_COLORS = { o: "#e39b55", s: "#b46c33", e: "#2b2a27", n: "#e7a3a6", w: "#f6ead6" };

type Step =
  | { kind: "idle"; duration: number }
  | { kind: "sleep"; duration: number }
  | { kind: "roll"; duration: number }
  | { kind: "walk"; to: number }
  | { kind: "jump"; to: Surface; x: number }
  | { kind: "paw"; flower: number; hits: number };

type Flower = { x: number; stem: number; color: string; shape: number; phase: number; hitAt: number };
type Particle = { x: number; y: number; born: number; kind: "z" | "petal"; color: string };

// The board follows the visitor's 12- or 24-hour preference, without AM or PM, since the sky already shows it.
function boardTime(date: Date, hour12: boolean) {
  const hours = hour12 ? date.getHours() % 12 || 12 : date.getHours();
  return `${hour12 ? hours : String(hours).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function periodAt(date: Date): Period {
  const hour = date.getHours();
  if (hour >= 5 && hour < 10) return "morning";
  if (hour >= 10 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

// A small seeded generator keeps the flower bed identical between visits.
function seeded(seed: number) {
  return () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
}

function makeFlowers(from: number): Flower[] {
  const random = seeded(17);
  const colors = ["#e7a3a6", "#f4efe1", "#c7a4dd", "#f2c26b", "#e9846b", "#9fc3e6"];
  const flowers: Flower[] = [];
  for (let x = from; x < 178; x += 3 + Math.floor(random() * 4)) {
    if ([100, 146, 160].some((post) => Math.abs(post - x) < 3)) continue;
    flowers.push({ x, stem: 3 + Math.floor(random() * 6), color: colors[Math.floor(random() * colors.length)], shape: Math.floor(random() * 3), phase: random() * Math.PI * 2, hitAt: -1e9 });
  }
  return flowers;
}

export default function BusStop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const random = Math.random;
    const between = (low: number, high: number) => low + random() * (high - low);
    // Scene x of the canvas's left edge; 0 when the scene sits in the corner, negative when it spans the page.
    let left = 0;
    let fade = true;
    let flowers: Flower[] = [];
    let tufts: { x: number; height: number }[] = [];
    const groundRange = (): [number, number] => [left + 8, RANGE.ground[1]];
    const stars = Array.from({ length: 22 }, (_, index) => {
      const next = seeded(index * 13 + 3);
      return { x: Math.floor(40 + next() * 140), y: Math.floor(18 + next() * 40), twinkle: next() * 6 };
    });

    let period = periodAt(new Date());
    const hour12 = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 ?? false;
    const cat = {
      x: 124,
      y: period === "night" ? FEET.roof : FEET.bench,
      surface: (period === "night" ? "roof" : "bench") as Surface,
      facing: 1,
    };
    let queue: Step[] = [{ kind: period === "night" ? "sleep" : "idle", duration: 6000 }];
    let stepStart = 0;
    let jumpFrom = { x: 0, y: 0 };
    let blinkUntil = 0, nextBlink = 2000, tailUntil = 0, nextTail = 1500, nextZ = 0;
    let particles: Particle[] = [];
    let elapsed = 0, previous = 0, frame = 0, lastPeriodCheck = 0;

    const pixel = (x: number, y: number, width: number, height: number, color: string) => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    };

    const sprite = (rows: Sprite, centerX: number, feetY: number, facing: number, colors: Record<string, string>) => {
      const width = rows[0].length;
      const left = Math.round(centerX - width / 2);
      const top = Math.round(feetY) - rows.length;
      rows.forEach((row, rowIndex) => [...row].forEach((key, column) => {
        if (key === ".") return;
        const x = facing === 1 ? left + column : left + width - 1 - column;
        pixel(x, top + rowIndex, 1, 1, colors[key]);
      }));
    };

    const plan = (): Step[] => {
      const night = period === "night";
      const options: [number, () => Step[]][] = [];
      if (cat.surface === "roof") {
        options.push([night ? 6 : 1.5, () => [{ kind: "sleep", duration: night ? between(9000, 16000) : between(5000, 9000) }]]);
        options.push([2, () => [{ kind: "idle", duration: between(2500, 5000) }]]);
        options.push([3, () => [{ kind: "jump", to: "bench", x: Math.min(Math.max(cat.x, RANGE.bench[0]), RANGE.bench[1]) }]]);
      } else if (cat.surface === "bench") {
        options.push([3, () => [{ kind: "idle", duration: between(3000, 6000) }]]);
        options.push([night ? 4 : 1, () => [{ kind: "sleep", duration: night ? between(7000, 12000) : between(4000, 8000) }]]);
        options.push([2, () => [{ kind: "jump", to: "roof", x: cat.x + between(-6, 6) }]]);
        options.push([2.5, () => [{ kind: "jump", to: "ground", x: cat.x + (random() < .5 ? -12 : 12) }]]);
      } else {
        options.push([3, () => [{ kind: "walk", to: between(...groundRange()) }]]);
        options.push([3.5, () => {
          const flower = Math.floor(random() * flowers.length);
          const side = flowers[flower].x > cat.x ? -1 : 1;
          return [{ kind: "walk", to: flowers[flower].x + side * 8 }, { kind: "paw", flower, hits: 2 + Math.floor(random() * 3) }];
        }]);
        options.push([1.6, () => [{ kind: "roll", duration: between(2500, 4200) }]]);
        options.push([2, () => [{ kind: "idle", duration: between(2000, 4500) }]]);
        options.push([night ? 2 : .6, () => [{ kind: "sleep", duration: between(6000, 10000) }]]);
        options.push([2.6, () => [{ kind: "walk", to: between(...RANGE.bench) }, { kind: "jump", to: "bench", x: between(...RANGE.bench) }]]);
      }
      let pick = random() * options.reduce((sum, [weight]) => sum + weight, 0);
      for (const [weight, build] of options) {
        if ((pick -= weight) <= 0) return build();
      }
      return options[0][1]();
    };

    const advance = () => {
      queue.shift();
      if (!queue.length) queue = plan();
      stepStart = elapsed;
      jumpFrom = { x: cat.x, y: cat.y };
      const step = queue[0];
      if (step.kind === "walk") step.to = Math.min(Math.max(step.to, groundRange()[0]), groundRange()[1]);
      if (step.kind === "jump") step.x = Math.min(Math.max(step.x, RANGE[step.to][0]), RANGE[step.to][1]);
    };

    const sittingSprite = () => {
      if (elapsed > nextBlink) { blinkUntil = elapsed + 160; nextBlink = elapsed + between(2200, 5200); }
      if (elapsed > nextTail) { tailUntil = elapsed + 500; nextTail = elapsed + between(1400, 3600); }
      if (elapsed < blinkUntil) return CAT_BLINK;
      return elapsed < tailUntil ? CAT_TAIL_UP : CAT_SIT;
    };

    const sleepStep = (step: Extract<Step, { kind: "sleep" }>, time: number): Sprite => {
      if (elapsed > nextZ) {
        particles.push({ x: cat.x + cat.facing * 5, y: cat.y - 8, born: elapsed, kind: "z", color: period === "night" ? "#d6dbeb" : "#8b8f99" });
        nextZ = elapsed + 1700;
      }
      if (time > step.duration) advance();
      return Math.floor(elapsed / 1300) % 2 ? CAT_SLEEP_B : CAT_SLEEP_A;
    };

    const rollStep = (step: Extract<Step, { kind: "roll" }>, time: number, delta: number): Sprite => {
      if (time > step.duration) advance();
      // Rolling over flips which way the head points.
      else if (time % 1800 < delta) cat.facing = -cat.facing;
      return Math.floor(elapsed / 280) % 2 ? CAT_ROLL_B : CAT_ROLL_A;
    };

    const walkStep = (step: Extract<Step, { kind: "walk" }>, delta: number): Sprite => {
      const distance = step.to - cat.x;
      if (Math.abs(distance) < 1) {
        cat.x = step.to;
        advance();
        return sittingSprite();
      }
      cat.facing = Math.sign(distance);
      cat.x += Math.sign(distance) * Math.min(Math.abs(distance), delta * .017);
      return Math.floor(cat.x / 3) % 2 ? CAT_WALK_B : CAT_WALK_A;
    };

    const pawStep = (step: Extract<Step, { kind: "paw" }>, time: number): Sprite => {
      const flower = flowers[step.flower];
      cat.facing = flower.x > cat.x ? 1 : -1;
      const beat = Math.floor(time / 320);
      if (beat >= step.hits * 2) {
        advance();
        return sittingSprite();
      }
      const swiping = beat % 2 === 1;
      if (swiping && elapsed - flower.hitAt > 600) {
        flower.hitAt = elapsed;
        if (random() < .5) particles.push({ x: flower.x, y: GROUND - flower.stem - 2, born: elapsed, kind: "petal", color: flower.color });
      }
      return swiping ? CAT_PAW_DOWN : CAT_PAW_UP;
    };

    const jumpStep = (step: Extract<Step, { kind: "jump" }>, time: number): Sprite => {
      const crouch = 300, flight = 460, land = 140;
      if (time < crouch) return CAT_CROUCH;
      const targetY = FEET[step.to];
      if (time < crouch + flight) {
        const progress = (time - crouch) / flight;
        cat.facing = step.x >= jumpFrom.x ? 1 : -1;
        cat.x = jumpFrom.x + (step.x - jumpFrom.x) * progress;
        const arc = 8 + Math.max(0, jumpFrom.y - targetY) * .35;
        cat.y = jumpFrom.y + (targetY - jumpFrom.y) * progress - arc * Math.sin(Math.PI * progress);
        return CAT_JUMP;
      }
      cat.x = step.x;
      cat.y = targetY;
      cat.surface = step.to;
      if (time > crouch + flight + land) advance();
      return CAT_CROUCH;
    };

    // Returns the sprite for this frame after moving the cat.
    const update = (delta: number): Sprite => {
      const step = queue[0];
      const time = elapsed - stepStart;
      switch (step.kind) {
        case "idle":
          if (time > step.duration) advance();
          return sittingSprite();
        case "sleep": return sleepStep(step, time);
        case "roll": return rollStep(step, time, delta);
        case "walk": return walkStep(step, delta);
        case "paw": return pawStep(step, time);
        case "jump": return jumpStep(step, time);
      }
    };

    // The sky colour washes across the whole scene, strongest at the horizon and fading out towards the top.
    const drawSky = () => {
      const sky = context.createLinearGradient(0, 0, 0, GROUND);
      sky.addColorStop(0, `${SKY[period]}00`);
      sky.addColorStop(.35, `${SKY[period]}80`);
      sky.addColorStop(.75, `${SKY[period]}e0`);
      sky.addColorStop(1, SKY[period]);
      context.fillStyle = sky;
      context.fillRect(left, 0, WIDTH - left, GROUND);
      if (period !== "night") return;
      for (const star of stars) {
        const bright = Math.sin(elapsed / 900 + star.twinkle) > -.4;
        pixel(star.x, star.y, 1, 1, bright ? "#f4f1dc" : "#8d93b0");
      }
      sprite(MOON, 152, 17, 1, { m: "#f1ead0" });
    };

    // Shelter: glass back panel, posts, roof, then the bench in front of the glass.
    const drawShelter = (metal: string, night: boolean, evening: boolean) => {
      pixel(101, 52, 45, 20, night ? "#ffffff12" : "#ffffff59");
      pixel(101, 52, 45, 1, "#ffffff40");
      pixel(100, 49, 1, 35, metal);
      pixel(146, 49, 1, 35, metal);
      pixel(96, 46, 55, 3, night ? "#3f4656" : "#4d5c3c");
      pixel(96, 45, 55, 1, night ? "#565e70" : "#61714d");
      pixel(106, 66, 34, 1, "#8a6a48");
      pixel(106, 71, 34, 2, "#8a6a48");
      pixel(106, 73, 34, 1, "#6e5338");
      pixel(108, 67, 1, 4, metal);
      pixel(137, 67, 1, 4, metal);
      pixel(108, 74, 1, 10, metal);
      pixel(137, 74, 1, 10, metal);
      pixel(121, 49, 5, 1, evening ? "#ffe7a3" : "#d9d6c4");
      // Stop sign with a tiny bus.
      pixel(160, 40, 1, 44, metal);
      pixel(155, 31, 11, 10, "#4d5c3c");
      pixel(157, 33, 7, 4, "#f5f3ed");
      pixel(158, 34, 2, 1, "#4d5c3c");
      pixel(161, 34, 2, 1, "#4d5c3c");
      pixel(157, 37, 1, 1, "#f5f3ed");
      pixel(163, 37, 1, 1, "#f5f3ed");
    };

    // Departure board hanging under the roof, showing the visitor's local time.
    const drawBoard = (metal: string) => {
      const now = new Date();
      const label = boardTime(now, hour12);
      const textWidth = [...label].reduce((sum, character) => sum + LED_GLYPHS[character][0].length + 1, -1);
      const boardWidth = textWidth + 6;
      const boardLeft = Math.round(123.5 - boardWidth / 2);
      pixel(boardLeft + 2, 49, 1, 1, metal);
      pixel(boardLeft + boardWidth - 3, 49, 1, 1, metal);
      pixel(boardLeft, 50, boardWidth, 9, "#1f2124");
      pixel(boardLeft, 50, boardWidth, 1, "#3a3d42");
      // Unlit LEDs give the board its dot-matrix texture.
      for (let y = 52; y < 57; y++) for (let x = boardLeft + 2; x < boardLeft + boardWidth - 2; x++) pixel(x, y, 1, 1, "#2a2a28");
      // The colon blinks each second unless motion is reduced.
      const colonOn = reducedMotion.matches || now.getSeconds() % 2 === 0;
      let cursor = boardLeft + 3;
      for (const character of label) {
        const glyph = LED_GLYPHS[character];
        if (character !== ":" || colonOn) sprite(glyph.map((row) => row.replace(/0/g, ".")), cursor + Math.floor(glyph[0].length / 2), 57, 1, { "1": "#ffb547" });
        cursor += glyph[0].length + 1;
      }
    };

    const drawGround = (grassDark: string, grassLight: string) => {
      const grass = period === "night" ? "#35432f" : period === "dusk" ? "#76844f" : "#7f8e5a";
      pixel(left, GROUND, WIDTH - left, HEIGHT - GROUND, grass);
      pixel(left, GROUND + 5, WIDTH - left, HEIGHT - GROUND - 5, grassDark);
      for (const tuft of tufts) pixel(tuft.x, GROUND - tuft.height, 1, tuft.height, Math.abs(tuft.x) % 3 ? grassDark : grassLight);
      for (let x = left + 2; x < WIDTH; x += 7) pixel(x, GROUND + 2 + (Math.abs(x) % 3), 1, 1, grassLight);
    };

    const drawFlower = (flower: Flower, grassDark: string, grassLight: string) => {
      const sinceHit = elapsed - flower.hitAt;
      const sway = Math.round(Math.sin(elapsed / 1400 + flower.phase) * .6);
      const wobble = sinceHit < 600 ? (Math.floor(sinceHit / 90) % 2 ? 1 : -1) : sway;
      const top = GROUND - flower.stem;
      pixel(flower.x, top, 1, flower.stem, grassDark);
      const x = flower.x + wobble;
      if (flower.shape === 0) {
        // Five-petal cross with a yellow centre.
        pixel(x - 1, top - 2, 3, 1, flower.color);
        pixel(x, top - 3, 1, 3, flower.color);
        pixel(x, top - 2, 1, 1, "#f3d36b");
      } else if (flower.shape === 1) {
        // Tulip cup.
        pixel(x - 1, top - 3, 1, 2, flower.color);
        pixel(x + 1, top - 3, 1, 2, flower.color);
        pixel(x, top - 2, 1, 2, flower.color);
      } else {
        // Daisy ring.
        pixel(x - 1, top - 3, 3, 3, flower.color);
        pixel(x, top - 2, 1, 1, "#f3d36b");
        pixel(flower.x + 1, top + 1, 1, 1, grassLight);
      }
    };

    const drawParticles = () => {
      particles = particles.filter((particle) => elapsed - particle.born < 2600);
      for (const particle of particles) {
        const age = (elapsed - particle.born) / 2600;
        context.globalAlpha = 1 - age;
        if (particle.kind === "z") sprite(ZZZ, particle.x + Math.round(Math.sin(age * 6) * 1.5), particle.y - age * 14, 1, { z: particle.color });
        else pixel(Math.round(particle.x + age * 8), Math.min(GROUND - 1, Math.round(particle.y + age * 18)), 1, 1, particle.color);
        context.globalAlpha = 1;
      }
    };

    const drawLampGlow = () => {
      const lamp = context.createRadialGradient(123, 60, 1, 123, 60, 26);
      lamp.addColorStop(0, "#ffe7a366");
      lamp.addColorStop(1, "#ffe7a300");
      context.fillStyle = lamp;
      context.fillRect(94, 48, 58, 38);
    };

    // In the corner, fade the left edge so the scene melts into the page.
    const fadeLeftEdge = () => {
      context.globalCompositeOperation = "destination-in";
      // Eased stops spread the fade across the empty grass so there is no visible edge.
      const mask = context.createLinearGradient(0, 0, 96, 0);
      mask.addColorStop(0, "#00000000");
      mask.addColorStop(.25, "#00000014");
      mask.addColorStop(.5, "#00000059");
      mask.addColorStop(.75, "#000000b3");
      mask.addColorStop(1, "#000000");
      context.fillStyle = mask;
      context.fillRect(0, 0, WIDTH, HEIGHT);
      context.globalCompositeOperation = "source-over";
    };

    const drawScene = (catSprite: Sprite) => {
      const night = period === "night";
      const evening = period === "dusk" || night;
      const metal = night ? "#4b5160" : "#5c5f58";
      const grassDark = night ? "#28331f" : "#5f6e40";
      const grassLight = night ? "#435238" : "#98a56c";
      context.setTransform(1, 0, 0, 1, -left, 0);
      context.clearRect(left, 0, WIDTH - left, HEIGHT);
      drawSky();
      drawShelter(metal, night, evening);
      drawBoard(metal);
      drawGround(grassDark, grassLight);
      for (const flower of flowers) drawFlower(flower, grassDark, grassLight);
      sprite(catSprite, cat.x, cat.y, cat.facing, CAT_COLORS);
      drawParticles();
      if (evening) drawLampGlow();
      if (fade) fadeLeftEdge();
    };

    // Fits the canvas to its box: the fixed corner scene keeps 180 px, the in-page scene spans the full width.
    const resize = () => {
      fade = getComputedStyle(canvas).position === "fixed";
      const width = fade ? WIDTH : Math.max(WIDTH, Math.round(canvas.clientWidth / SCALE));
      left = WIDTH - width;
      if (canvas.width !== width) canvas.width = width;
      flowers = makeFlowers(left + 4);
      tufts = Array.from({ length: Math.round(width / 4) }, (_, index) => {
        const next = seeded(index * 31 + 5);
        return { x: Math.floor(next() * (WIDTH - 4 - left)) + left, height: 1 + Math.floor(next() * 3) };
      });
      cat.x = Math.min(Math.max(cat.x, groundRange()[0]), WIDTH);
      queue = [{ kind: cat.surface === "roof" || period === "night" ? "sleep" : "idle", duration: 3000 }];
      stepStart = elapsed;
      if (reducedMotion.matches || document.hidden) drawScene(period === "night" ? CAT_SLEEP_A : CAT_SIT);
    };

    const tick = (now: number) => {
      const delta = previous ? Math.min(now - previous, 100) : 16;
      previous = now;
      elapsed += delta;
      if (elapsed - lastPeriodCheck > 60000) { period = periodAt(new Date()); lastPeriodCheck = elapsed; }
      drawScene(update(delta));
      frame = requestAnimationFrame(tick);
    };

    let minuteTimer = 0;
    const start = () => {
      cancelAnimationFrame(frame);
      clearInterval(minuteTimer);
      previous = 0;
      if (reducedMotion.matches) minuteTimer = window.setInterval(() => drawScene(period === "night" ? CAT_SLEEP_A : CAT_SIT), 30000);
      if (reducedMotion.matches) drawScene(period === "night" ? CAT_SLEEP_A : CAT_SIT);
      else if (!document.hidden) frame = requestAnimationFrame(tick);
    };

    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", start);
    resize();
    start();
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(minuteTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} className="bus-stop" width={WIDTH} height={HEIGHT} aria-hidden="true" />;
}
