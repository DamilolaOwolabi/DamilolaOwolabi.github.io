import { createScope, createTimeline, stagger, svg } from "animejs";
import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { milestones } from "@/data/profile";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * The hero's signature visual: Dammy's career drawn as a one-line
 * distribution diagram. A utility source feeds a main line, and every role
 * or degree is a tap with a pole-top transformer symbol under it.
 *
 * Anime.js draws it in order on first load: main line, then each drop,
 * then the transformers and labels. Horizontal on desktop, vertical on
 * phones so the labels stay readable.
 */
export function FeederDiagram() {
  const root = useRef<SVGSVGElement>(null);
  const wide = useMediaQuery("(min-width: 768px)");
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (!root.current || reduceMotion) return;

    // A scope ties every animation to this SVG and reverts them on unmount
    // or when the layout flips between horizontal and vertical.
    const scope = createScope({ root: root.current }).add(() => {
      createTimeline({ defaults: { ease: "outQuad" } })
        .add(svg.createDrawable(".feeder-main"), {
          draw: ["0 0", "0 1"],
          duration: 1200,
          delay: 350,
        })
        .add(
          svg.createDrawable(".feeder-drop"),
          { draw: ["0 0", "0 1"], duration: 260, delay: stagger(140) },
          "-=900"
        )
        .add(
          ".feeder-xfmr",
          { scale: [0, 1], opacity: [0, 1], duration: 420, delay: stagger(140) },
          "<<+=120"
        )
        .add(
          ".feeder-label",
          { opacity: [0, 1], y: [6, 0], duration: 500, delay: stagger(140) },
          "<<+=80"
        );
    });
    return () => scope.revert();
  }, [wide, reduceMotion]);

  return wide ? <Horizontal svgRef={root} /> : <Vertical svgRef={root} />;
}

type SvgRef = { svgRef: React.RefObject<SVGSVGElement | null> };

/** Shared style so transformer symbols scale from their own centre. */
const xfmrStyle = { transformBox: "fill-box", transformOrigin: "center" } as const;

/** Utility source: a circle with a sine wave, the standard AC source symbol. */
function Source({ x, y }: { x: number; y: number }) {
  return (
    <g className="text-phase-a">
      <circle cx={x} cy={y} fill="none" r={15} stroke="currentColor" strokeWidth={2} />
      <path
        d={`M${x - 8} ${y} q4 -8 8 0 t8 0`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      />
    </g>
  );
}

/** Two overlapping circles: the one-line symbol for a transformer. */
function Transformer({ x, y, vertical, current }: { x: number; y: number; vertical?: boolean; current?: boolean }) {
  const dx = vertical ? 11 : 0;
  const dy = vertical ? 0 : 11;
  return (
    <g
      className={`feeder-xfmr ${current ? "text-phase-b" : "text-phase-c"}`}
      style={xfmrStyle}
    >
      <circle cx={x} cy={y} fill="var(--background)" r={8} stroke="currentColor" strokeWidth={2} />
      <circle cx={x + dx} cy={y + dy} fill="var(--background)" r={8} stroke="currentColor" strokeWidth={2} />
    </g>
  );
}

function Horizontal({ svgRef }: SvgRef) {
  const W = 1200;
  const busY = 64;
  const first = 210;
  const step = (1110 - first) / (milestones.length - 1);

  return (
    <svg
      aria-label="Career timeline drawn as a distribution feeder"
      className="h-auto w-full overflow-visible"
      ref={svgRef}
      role="img"
      viewBox={`0 0 ${W} 210`}
    >
      <Source x={30} y={busY} />
      <path
        className="feeder-main text-phase-a"
        d={`M45 ${busY} H${W - 20}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
      />
      {/* Open breaker square on the main, just after the source. */}
      <rect fill="var(--background)" height={14} stroke="currentColor" strokeWidth={2} width={14} x={96} y={busY - 7} className="feeder-xfmr text-phase-a" style={xfmrStyle} />
      {milestones.map((m, i) => {
        const x = first + i * step;
        const current = i === milestones.length - 1;
        return (
          <g key={`${m.org}-${m.year}`}>
            <path
              className="feeder-drop text-phase-a"
              d={`M${x} ${busY} V${busY + 44}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            />
            <circle className="feeder-xfmr text-phase-a" cx={x} cy={busY} fill="currentColor" r={4} style={xfmrStyle} />
            <Transformer current={current} x={x} y={busY + 52} />
            <g className="feeder-label">
              <text
                className={`display fill-current text-[19px] ${current ? "text-phase-b" : "text-foreground"}`}
                textAnchor="middle"
                x={x}
                y={busY + 103}
              >
                {m.year}
              </text>
              <text className="fill-current text-[15px] font-semibold text-foreground" textAnchor="middle" x={x} y={busY + 124}>
                {m.org}
              </text>
              <text className="fill-current text-[13px] text-muted-foreground" textAnchor="middle" x={x} y={busY + 142}>
                {m.title}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function Vertical({ svgRef }: SvgRef) {
  const busX = 22;
  const first = 92;
  const step = 74;
  const H = first + step * (milestones.length - 1) + 50;

  return (
    <svg
      aria-label="Career timeline drawn as a distribution feeder"
      className="h-auto w-full max-w-sm overflow-visible"
      ref={svgRef}
      role="img"
      viewBox={`0 0 340 ${H}`}
    >
      <Source x={busX} y={20} />
      <path
        className="feeder-main text-phase-a"
        d={`M${busX} 35 V${H - 10}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
      />
      {milestones.map((m, i) => {
        const y = first + i * step;
        const current = i === milestones.length - 1;
        return (
          <g key={`${m.org}-${m.year}`}>
            <path
              className="feeder-drop text-phase-a"
              d={`M${busX} ${y} H${busX + 30}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            />
            <circle className="feeder-xfmr text-phase-a" cx={busX} cy={y} fill="currentColor" r={4} style={xfmrStyle} />
            <Transformer current={current} vertical x={busX + 38} y={y} />
            <g className="feeder-label">
              <text
                className={`display fill-current text-[17px] ${current ? "text-phase-b" : "text-foreground"}`}
                x={busX + 70}
                y={y - 6}
              >
                {m.year}
              </text>
              <text className="fill-current text-[14px] text-foreground" x={busX + 70} y={y + 13}>
                <tspan className="font-semibold">{m.org}</tspan>
                <tspan className="fill-muted-foreground">{`, ${m.title}`}</tspan>
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
