import { useMemo, useState } from "react";
import { generateQr, type QrResult } from "./lib/qr";
import QrPreview from "./components/QrPreview";
import TextInput from "./components/TextInput";
import { downloadQrPng } from "./lib/qr-png";

const generationErrors: Record<QrResult["status"], string> = {
  empty: "",
  success: "",
  "too-long": "入力された文字列が長すぎるため、QRコードを生成できません。文字列を短くしてください。",
  error: "QRコードの生成に失敗しました。",
};

export default function App() {
  const [text, setText] = useState("");
  const [saveError, setSaveError] = useState("");
  const result = useMemo(() => generateQr(text), [text]);
  const error = generationErrors[result.status];

  function changeText(value: string) {
    setText(value);
    setSaveError("");
  }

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
          <QrPreview result={result} hasError={Boolean(error)} saveError={saveError} onSave={savePng} />
          <TextInput text={text} error={error} onTextChange={changeText} />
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
