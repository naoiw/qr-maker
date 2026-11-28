import { useMemo, useState } from "react";
import { LEVELS, makeLessonQr, utf8Bytes, type Level } from "./model";
import { qrPath, qrSymbolSize } from "../lib/qr-render";

const SAMPLES = [
  { label: "数字", text: "012345678901234567890123456789" },
  { label: "英数字", text: "HELLO WORLD 1234567890" },
  { label: "URL", text: "https://naoiw.github.io/qr-maker/" },
  { label: "日本語", text: "QRコードの仕組みを学ぶ" },
];

export default function CapacityDemo() {
  const [text, setText] = useState(SAMPLES[2].text);
  const [level, setLevel] = useState<Level>("L");
  const qr = useMemo(() => makeLessonQr(text, level), [text, level]);
  const bytes = useMemo(() => utf8Bytes(text), [text]);
  const path = useMemo(() => qr ? qrPath(qr.modules.data, qr.modules.size) : "", [qr]);
  const size = qr ? qrSymbolSize(qr.modules.size) : 0;
  const firstBytes = Array.from(bytes.slice(0, 12), (byte) => byte.toString(16).toUpperCase().padStart(2, "0")).join(" ");

  return (
    <div className="edu-demo">
      <div className="edu-figure">
        <div className="edu-code">
          {qr ? (
            <svg className="edu-matrix" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="実際に生成したQRコード" shapeRendering="crispEdges">
              <rect width={size} height={size} fill="#fff" />
              <path d={path} fill="#000" />
            </svg>
          ) : <p>テキストを入力してください</p>}
        </div>
        <div className="edu-metrics" aria-live="polite">
          <div><span>VERSION</span><strong>{qr?.version ?? "–"}</strong></div>
          <div><span>MODULES</span><strong>{qr ? `${qr.modules.size} × ${qr.modules.size}` : "–"}</strong></div>
          <div><span>UTF-8 BYTES</span><strong>{bytes.length}</strong></div>
        </div>
      </div>
      <div className="edu-controls">
        <label htmlFor="lesson-text">比較するテキスト（最大200文字相当）</label>
        <textarea id="lesson-text" rows={3} maxLength={200} value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} />
        <div className="edu-options" aria-label="サンプル入力">
          {SAMPLES.map((sample) => <button type="button" key={sample.label} onClick={() => setText(sample.text)}>{sample.label}</button>)}
        </div>
        <fieldset>
          <legend>誤り訂正レベル</legend>
          <div className="edu-options">
            {LEVELS.map((item) => (
              <label className="edu-radio" key={item.id}>
                <input type="radio" name="lesson-level" value={item.id} checked={level === item.id} onChange={() => setLevel(item.id)} />
                {item.id}（約{item.recovery}%）
              </label>
            ))}
          </div>
        </fieldset>
        <div className="edu-bytes">
          <strong>UTF-8の先頭12バイト（16進数）</strong>
          <code>{firstBytes || "–"}{bytes.length > 12 ? " …" : ""}</code>
          <p>UTF-8のバイト列は文字の符号化例です。実際のQRでは数字・英数字などの効率的なモードも自動選択されます。</p>
        </div>
        <p className="edu-caption">入力を変えたり、同じ入力でLとHを切り替えたりしてみましょう。必要なセル数の変化はデータの種類と長さにも依存します。</p>
      </div>
    </div>
  );
}
