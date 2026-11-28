import { useState } from "react";
import { createStructureExample, REGIONS, structureRegion, STRUCTURE_SIZE, type Region } from "./model";
import { QUIET_ZONE, qrSymbolSize } from "../lib/qr-render";

const example = createStructureExample();
const total = qrSymbolSize(STRUCTURE_SIZE);
const cells = Array.from({ length: total * total }, (_, index) => {
  const x = index % total;
  const y = Math.floor(index / total);
  const row = y - QUIET_ZONE;
  const col = x - QUIET_ZONE;
  const region = structureRegion(row, col);
  const dark = region !== "quiet" && Boolean(example.modules.data[row * STRUCTURE_SIZE + col]);
  return { x, y, region, dark };
});

export default function StructureDemo() {
  const [selected, setSelected] = useState<Region | "all">("all");
  return (
    <div className="edu-demo">
      <div className="edu-figure">
        <svg className="edu-matrix" viewBox={`0 0 ${total} ${total}`} role="img"
          aria-label="Version 2のQRコードの構造を色分けした教材。読み取り用ではありません。" shapeRendering="crispEdges">
          <rect width={total} height={total} fill="#fff" />
          {cells.map(({ x, y, region, dark }) => {
            const highlighted = selected === region;
            const color = REGIONS.find((item) => item.id === region)?.color ?? "#111827";
            const fill = selected === "all" || highlighted
              ? (dark ? color : highlighted && region !== "quiet" ? color : "#fff")
              : (dark ? "#a8b2bf" : "#fff");
            return <rect key={y * total + x} x={x} y={y} width={1} height={1}
              fill={region === "quiet" && highlighted ? color : fill}
              opacity={highlighted && !dark ? .22 : 1} />;
          })}
        </svg>
        <p className="edu-caption">HELLO WORLD / Version 2 / 25 × 25セル（余白を除く）<br />色分けは学習用です。読み取りには通常のMakerを使ってください。</p>
      </div>
      <div>
        <div className="edu-options" aria-label="強調する領域">
          <button type="button" aria-pressed={selected === "all"} onClick={() => setSelected("all")}>すべて</button>
          {REGIONS.map((region) => (
            <button key={region.id} type="button" aria-pressed={selected === region.id} onClick={() => setSelected(region.id)}>
              <span className="edu-swatch" style={{ backgroundColor: region.color }} aria-hidden="true" />
              {region.label}
            </button>
          ))}
        </div>
        <dl className="edu-legend">
          {REGIONS.filter((region) => selected === "all" || selected === region.id).map((region) => (
            <div key={region.id}>
              <dt><span className="edu-swatch" style={{ backgroundColor: region.color }} aria-hidden="true" />{region.label}</dt>
              <dd>{region.description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
