import { useMemo, useState } from "react";
import { generateQr, type QrResult } from "./lib/qr";
import QrPreview from "./components/QrPreview";
import TextInput from "./components/TextInput";
import SiteLayout from "./components/SiteLayout";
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
    <SiteLayout current="maker">
      <main className="main-content">
        <div className="maker-grid">
          <QrPreview result={result} hasError={Boolean(error)} saveError={saveError} onSave={savePng} />
          <TextInput text={text} error={error} onTextChange={changeText} />
        </div>
      </main>
    </SiteLayout>
  );
}
