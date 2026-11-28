interface TextInputProps {
  text: string;
  error: string;
  onTextChange: (text: string) => void;
}

export default function TextInput({ text, error, onTextChange }: TextInputProps) {
  return (
    <section className="panel input-panel" aria-labelledby="input-heading">
      <h2 id="input-heading"><label htmlFor="qr-text">テキスト入力</label></h2>
      <textarea
        id="qr-text"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder="URLや任意のテキストを入力"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "qr-error" : undefined}
        spellCheck={false}
      />
      {error && <p className="error-message" id="qr-error" role="alert">{error}</p>}
    </section>
  );
}
