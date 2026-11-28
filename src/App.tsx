import { useMemo, useState } from "react";
import { generateQr } from "./lib/qr";
import { qrPath, QUIET_ZONE } from "./lib/qr-render";
import { downloadQrPng } from "./lib/qr-png";

export default function App() {
  const [text, setText] = useState("");
  const [saveError, setSaveError] = useState("");
  const result = useMemo(() => generateQr(text), [text]);
  const path = useMemo(
    () => result.status === "success" ? qrPath(result.modules, result.size) : "",
    [result],
  );
  const error = result.status === "too-long"
    ? "入力された文字列が長すぎるため、QRコードを生成できません。文字列を短くしてください。"
    : result.status === "error" ? "QRコードの生成に失敗しました。" : "";

  function savePng() {
    if (result.status !== "success") return;
    setSaveError("");
    try {
      downloadQrPng(result.modules, result.size);
    } catch {
      setSaveError("PNG画像の生成に失敗しました。");
    }
  }

  return (
    <div className="page">
      <header className="site-header">
        <h1 className="site-brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
              <path d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z" stroke="currentColor" strokeWidth="2" />
              <path d="M6 6h1v1H6z M17 6h1v1h-1z M6 17h1v1H6z M14 14h3v3h-3z M18 18h3v3h-3z M20 14h1v3h-1z M14 19h2v2h-2z" fill="currentColor" />
            </svg>
          </span>
          <span>QR MAKER</span>
        </h1>
        <span className="header-caption">QR CODE GENERATOR</span>
      </header>
      <main className="main-content">
        <div className="maker-grid">
          <section className="panel input-panel" aria-labelledby="input-heading">
            <h2 id="input-heading"><label htmlFor="qr-text">テキスト入力</label></h2>
            <textarea
              id="qr-text"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setSaveError("");
              }}
              placeholder="URLや任意のテキストを入力"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "qr-error" : undefined}
              spellCheck={false}
            />
            {error && <p className="error-message" id="qr-error" role="alert">{error}</p>}
          </section>
          <section className="panel preview-panel" aria-labelledby="preview-heading">
            <h2 id="preview-heading">QRコード</h2>
            <div className="qr-preview">
              {result.status === "success" ? (
                <svg
                  className="qr-symbol"
                  role="img"
                  aria-label="生成されたQRコード"
                  viewBox={`0 0 ${result.size + QUIET_ZONE * 2} ${result.size + QUIET_ZONE * 2}`}
                  shapeRendering="crispEdges"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect width="100%" height="100%" fill="#fff" />
                  <path d={path} fill="#000" />
                </svg>
              ) : (
                <p className="preview-placeholder">
                  {error ? "QRコードを表示できません" : "テキストを入力するとQRコードが表示されます"}
                </p>
              )}
            </div>
            {result.status === "success" && (
              <p className="qr-details">Version {result.version} · {result.size} × {result.size}</p>
            )}
            <button className="save-button" type="button" disabled={result.status !== "success"} onClick={savePng}>
              PNGを保存
            </button>
            {saveError && <p className="error-message" role="alert">{saveError}</p>}
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <span>QR MAKER</span>
        <a href="https://github.com/naoiw/qr-maker" target="_blank" rel="noopener noreferrer" aria-label="GitHubでソースコードを開く">
          GitHub <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </div>
  );
}
