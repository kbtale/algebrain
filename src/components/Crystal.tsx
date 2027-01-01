import { useId, useRef } from 'react';

type Point = [number, number];

const colors = [
  ['#f0fdff', '#87d6ff', '#c9f7ff', '#59bdf9'],
  ['#0047c7', '#008bfd', '#01caed', '#0658dd'],
  ['#00b2e7', '#00e8e9', '#58fff2', '#00a6bd'],
  ['#f4ffce', '#b9f674', '#eeffbb', '#59bf33'],
  ['#60c924', '#99f541', '#dfff66', '#4db825'],
  ['#9bee49', '#cdff68', '#efffa4', '#76d531'],
];

function Materials({ id }: { id: string }) {
  return (
    <defs>
      {colors.map(([a, b, c, d], i) => (
        <linearGradient key={a} id={id + i} x1="0" y1="0" x2=".85" y2="1">
          <stop stopColor={d} />
          <stop offset=".075" stopColor={a} />
          <stop offset=".48" stopColor={b} />
          <stop offset=".84" stopColor={c} />
          <stop offset="1" stopColor={d} />
        </linearGradient>
      ))}
      <linearGradient id={id + 'edge'} x2=".7" y2="1">
        <stop stopColor="white" />
        <stop offset=".24" stopColor="#fff" stopOpacity=".16" />
        <stop offset=".42" stopColor="#fff" stopOpacity=".98" />
        <stop offset=".6" stopColor="#fff" stopOpacity=".25" />
        <stop offset=".87" stopColor="#fff" />
        <stop offset="1" stopColor="#defaff" stopOpacity=".42" />
      </linearGradient>
      <linearGradient id={id + 'light'} x2=".96" y2=".15">
        <stop stopColor="#fff" stopOpacity=".64" />
        <stop offset=".14" stopColor="#fff" stopOpacity=".16" />
        <stop offset=".53" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="white" stopOpacity=".3" />
      </linearGradient>
      <radialGradient id={id + 'aqua'}>
        <stop stopColor="#009bbc" stopOpacity=".58" />
        <stop offset=".55" stopColor="#00e2ff" stopOpacity=".32" />
        <stop offset="1" stopColor="#02c5ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 'lime'}>
        <stop stopColor="#67ac0a" stopOpacity=".52" />
        <stop offset=".7" stopColor="#ceff24" stopOpacity=".28" />
        <stop offset="1" stopColor="#bcf422" stopOpacity="0" />
      </radialGradient>
      <pattern id={id + 'grid'} width="112" height="60" patternUnits="userSpaceOnUse">
        <path d="M0 0 112 60M112 0 0 60" stroke="var(--ds-grid)" fill="none" opacity=".62" />
      </pattern>
      <radialGradient id={id + 'fade'}>
        <stop offset=".5" stopColor="white" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id={id + 'floor'}>
        <ellipse cx="380" cy="310" rx="500" ry="365" fill={'url(#' + id + 'fade)'} />
      </mask>
    </defs>
  );
}

function Pane({
  start,
  u,
  v,
  index,
  id,
}: {
  start: Point;
  u: Point;
  v: Point;
  index: number;
  id: string;
}) {
  const material = (key: number | string) => 'url(#' + id + key + ')';
  const matrix = [u[0] / 100, u[1] / 100, v[0] / 100, v[1] / 100, ...start];
  return (
    <g transform={'matrix(' + matrix.join(' ') + ')'}>
      <rect
        width="100"
        height="100"
        rx="5"
        fill={material(index)}
        fillOpacity=".95"
        stroke={index > 2 ? '#5cb12c' : '#008de2'}
        strokeWidth="1"
      />
      <rect
        x="1"
        y="1"
        width="98"
        height="98"
        rx="5"
        fill={material('light')}
        stroke={material('edge')}
        strokeWidth="2.6"
      />
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="3"
        fill="none"
        stroke="#fff"
        opacity=".84"
        strokeWidth=".95"
      />
      <path d="M6 86 Q45 103 94 75 V94 H6Z M5 7 H95 L5 24Z" fill="white" opacity=".17" />
      <path
        d="M6 8V88 M9 94H85 M93 6V53"
        stroke="white"
        strokeWidth="1.6"
        opacity=".56"
        fill="none"
      />
      <path d="M4 6 39 5M81 95 96 94 96 82" fill="none" stroke="white" strokeWidth="2" />
    </g>
  );
}

export function Crystal({
  size,
  yaw,
  pitch,
  rotate,
  slice,
  unfold = false,
}: {
  size: number;
  yaw: number;
  pitch: number;
  rotate: (yaw: number, pitch: number) => void;
  slice?: number;
  unfold?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '') + 'glass';
  const drag = useRef<number[] | null>(null);
  const angle = ((((yaw % 90) + 90) % 90) * Math.PI) / 180;
  const elevation = (pitch * Math.PI) / 180;
  const dx = Math.cos(angle),
    dy = Math.sin(angle),
    z = Math.sin(elevation);
  const unit = size === 3 ? 107 : 151;
  const face = (key: string, start: Point, u: Point, v: Point, index: number) => (
    <Pane key={key} id={id} start={start} u={u} v={v} index={index} />
  );
  function solid(n: number, length: number, center: Point, reference = false) {
    const project = (x: number, y: number, h: number): Point => [
      center[0] + (dx * (x - n / 2) - dy * (y - n / 2)) * length,
      center[1] +
        ((dy * (x - n / 2) + dx * (y - n / 2)) * z - Math.cos(elevation) * (h - n / 2)) * length,
    ];
    const edge = length * 0.974;
    const u: Point = [dx * edge, dy * z * edge],
      v: Point = [-dy * edge, dx * z * edge],
      down: Point = [0, Math.cos(elevation) * edge];
    const cubes = Array.from({ length: n ** 3 }, (_, i) => {
      const x = i % n,
        y = Math.floor(i / n) % n,
        h = Math.floor(i / n / n);
      return { x, y, h, depth: (dy * x + dx * y) * Math.cos(elevation) + h * z };
    }).sort((a, b) => a.depth - b.depth);
    return cubes.map(({ x, y, h }) => {
      if (!reference && slice && h >= slice) return null;
      const idx = reference ? 3 : 0;
      const high = h + 0.974;
      return (
        <g key={[x, y, h].join('-')}>
          {face('left', project(x, y + 0.974, high), u, down, idx + 1)}
          {face('right', project(x + 0.974, y, high), v, down, idx + 2)}
          {face('top', project(x, y, high), u, v, idx)}
        </g>
      );
    });
  }
  const unfolded = [
    [-1, 0],
    [0, -1],
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
  ];
  return (
    <svg
      className="ds-crystal"
      viewBox="0 0 760 610"
      role="img"
      aria-label={
        unfold
          ? 'Six faces of a cube unfolded into a net'
          : size + ' by ' + size + ' by ' + (slice ?? size) + ' glass unit cubes'
      }
      onPointerDown={(e) => {
        if (unfold) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = [e.clientX, e.clientY, yaw, pitch];
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d)
          rotate(
            d[2] + (e.clientX - d[0]) * 0.45,
            Math.min(68, Math.max(10, d[3] - (e.clientY - d[1]) * 0.36)),
          );
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      <Materials id={id} />
      <rect width="760" height="610" fill={'url(#' + id + 'grid)'} mask={'url(#' + id + 'floor)'} />
      {unfold ? (
        <g>
          {unfolded.map(([x, y], i) =>
            Array.from({ length: size ** 2 }, (_, cell) => {
              const side = 144 / size;
              return face(
                i + '-' + cell,
                [
                  236 + x * 144 + (cell % size) * side,
                  234 + y * 144 + Math.floor(cell / size) * side,
                ],
                [side - 1, 0],
                [0, side - 1],
                i % 3,
              );
            }),
          )}
        </g>
      ) : (
        <>
          <ellipse cx="484" cy="467" rx="318" ry="135" fill={'url(#' + id + 'aqua)'} />
          <ellipse cx="166" cy="541" rx="150" ry="48" fill={'url(#' + id + 'lime)'} />
          <ellipse cx="442" cy="488" rx="180" ry="42" fill={'url(#' + id + 'aqua)'} />
          {solid(size, unit, [450, 282])}
          {solid(1, unit, [116, 451], true)}
        </>
      )}
    </svg>
  );
}
