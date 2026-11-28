import { useMemo } from "react";
import type { QrResult } from "../lib/qr";
import { qrPath, qrSymbolSize } from "../lib/qr-render";

interface QrPreviewProps {
  result: QrResult;
  hasError: boolean;
  saveError: string;
  onSave: () => void;
}

export default function QrPreview({ result, hasError, saveError, onSave }: QrPreviewProps) {
  const path = useMemo(
    () => result.status === "success" ? qrPath(result.modules, result.size) : "",
    [result],
  );
  const symbolSize = result.status === "success" ? qrSymbolSize(result.size) : 0;

  return (
    <section className="panel preview-panel" aria-labelledby="preview-heading">
      <h2 id="preview-heading">QRコード</h2>
      <div className="qr-preview">
        {result.status === "success" ? (
          <svg
            className="qr-symbol"
            role="img"
            aria-label="生成されたQRコード"
            viewBox={`0 0 ${symbolSize} ${symbolSize}`}
            shapeRendering="crispEdges"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="100%" height="100%" fill="#fff" />
            <path d={path} fill="#000" />
          </svg>
        ) : (
          <p className="preview-placeholder">
            {hasError ? "QRコードを表示できません" : "テキストを入力するとQRコードが表示されます"}
          </p>
        )}
      </div>
      {result.status === "success" && (
        <p className="qr-details">Version {result.version} · {result.size} × {result.size}</p>
      )}
      <button className="save-button" type="button" disabled={result.status !== "success"} onClick={onSave}>
        PNGを保存
      </button>
      {saveError && <p className="error-message" role="alert">{saveError}</p>}
    </section>
  );
}
