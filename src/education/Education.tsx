import SiteLayout from "../components/SiteLayout";
import StructureDemo from "./StructureDemo";
import CapacityDemo from "./CapacityDemo";

const topics = [
  ["structure", "01 構造"],
  ["encoding", "02 符号化"],
  ["version", "03 バージョン・容量"],
  ["correction", "04 誤り訂正"],
  ["process", "05 生成・読み取り"],
  ["practice", "06 演習・参考資料"],
] as const;

export default function Education() {
  return (
    <SiteLayout current="education">
      <main className="main-content education-main">
        <section className="edu-hero">
          <p className="edu-kicker">EDUCATION / QR CODE</p>
          <h1>QRコードの仕組みを学ぶ</h1>
          <p>四角い白黒の模様に、なぜ文字やURLを格納できるのか。QR Model 2の構造から、符号化、誤り訂正、カメラによる読み取りまでを図と実際のQRコードで確認します。</p>
          <nav className="edu-toc" aria-label="学習目次">
            {topics.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
        </section>

        <section className="edu-section" id="structure">
          <p className="edu-kicker">01 / STRUCTURE</p>
          <h2>QRコードの構造</h2>
          <p>白黒の最小単位をモジュール（セル）と呼びます。すべてのセルが文字データではなく、読み取り位置や向きを示す機能パターンも含まれています。QRコードは1994年にデンソーウェーブが開発した2次元コードです。</p>
          <StructureDemo />
          <p>この教材はVersion 2を固定して表示しています。Version 7以上では、さらにバージョン情報の領域が追加されます。</p>
        </section>

        <section className="edu-section" id="encoding">
          <p className="edu-kicker">02 / ENCODING</p>
          <h2>文字をビット列に変える</h2>
          <p>入力の種類に応じて、効率よく表現できる符号化モードを使用します。モード指示子、文字数指示子、データビットなどを組み合わせるため、文字数が同じでも必要なセル数は同じとは限りません。</p>
          <div className="edu-table-wrap">
            <table className="edu-table">
              <thead><tr><th scope="col">モード</th><th scope="col">格納方法</th><th scope="col">例</th></tr></thead>
              <tbody>
                <tr><th scope="row">数字</th><td>3桁を10ビット（端数2桁は7、1桁は4）</td><td><code>123 → 0001111011</code></td></tr>
                <tr><th scope="row">英数字</th><td>45種類の文字を2文字ずつ11ビット（端数1文字は6）</td><td><code>AB → 00111001101</code></td></tr>
                <tr><th scope="row">バイト</th><td>1バイトを8ビット。UTF-8では複数バイトの文字もある</td><td><code>A → 01000001</code></td></tr>
                <tr><th scope="row">漢字</th><td>規格で定めるShift_JIS範囲の1文字を13ビット</td><td>対応する漢字など</td></tr>
              </tbody>
            </table>
          </div>
          <p>たとえば「あ」はUTF-8では <code>E3 81 82</code> の3バイトです。QR MakerではUnicodeの保持を優先し、漢字専用モードは使わずバイトモード等で生成します。</p>
        </section>

        <section className="edu-section" id="version">
          <p className="edu-kicker">03 / VERSION &amp; CAPACITY</p>
          <h2>バージョンと情報量</h2>
          <p>Version 1から40まであり、一辺のセル数は <code>17 + 4 × Version</code> で求まります。余白は含みません。数字だけならVersion 40・レベルLで最大7,089桁、バイトモードでは最大2,953バイトを格納できます。</p>
          <div className="edu-metrics edu-version-metrics">
            {[1, 2, 10, 40].map((version) => <div key={version}><span>VERSION {version}</span><strong>{17 + 4 * version} × {17 + 4 * version}</strong></div>)}
          </div>
          <h3>実験：入力と誤り訂正レベルを変える</h3>
          <CapacityDemo />
        </section>

        <section className="edu-section" id="correction">
          <p className="edu-kicker">04 / ERROR CORRECTION</p>
          <h2>なぜ汚れても読み取れるのか</h2>
          <p>QRコードはReed–Solomon符号を使い、データに冗長な誤り訂正コードワードを加えます。読み取り時に誤ったコードワードを一定範囲で復元できます。レベルを上げるほど冗長性が増え、同じバージョンのデータ容量は減ります。</p>
          <div className="edu-levels">
            {[["L", 7], ["M", 15], ["Q", 25], ["H", 30]].map(([level, rate]) => (
              <div className="edu-level" key={level}>
                <strong>{level}</strong><div className="edu-track"><span style={{ width: `${rate}%` }} /></div><span>約{rate}%</span>
              </div>
            ))}
          </div>
          <p>割合は復元可能なコードワード数の目安であり、画像面積を同じ割合だけ隠せる保証ではありません。位置検出パターンや余白を損なうと、復元以前に読み取れなくなる場合もあります。</p>
        </section>

        <section className="edu-section" id="process">
          <p className="edu-kicker">05 / GENERATE &amp; DECODE</p>
          <h2>生成から読み取りまで</h2>
          <ol className="edu-steps">
            <li><strong>データ分析と符号化</strong><span>文字の種類を判断し、モードごとのビット列に変換する。終端・パディングを追加する。</span></li>
            <li><strong>誤り訂正</strong><span>コードワードを分割し、Reed–Solomonの訂正情報を計算。規格に従って並べ替える。</span></li>
            <li><strong>行列に配置</strong><span>機能パターンを除いた領域に、右下から2列ずつ上下に走査しながらビットを置く。</span></li>
            <li><strong>マスクと形式情報</strong><span>8種類のマスク候補を評価して白黒の偏りや紛らわしい模様を抑える。形式情報でレベルとマスク番号を示す。</span></li>
            <li><strong>読み取り・復号</strong><span>カメラ画像から位置とセルを特定し、形式情報を読み、マスクを解除。誤り訂正を行って元のデータを取り出す。</span></li>
          </ol>
        </section>

        <section className="edu-section" id="practice">
          <p className="edu-kicker">06 / PRACTICE</p>
          <h2>試してみよう</h2>
          <details className="edu-question"><summary>Version 10の一辺は何セル？</summary><p>57セルです。17 + 4 × 10 = 57。周囲の4セルずつの余白を含めると65セル相当です。</p></details>
          <details className="edu-question"><summary>数字だけの文字列と同じ長さの日本語では、なぜ必要な容量が違う？</summary><p>数字は3桁を10ビットにまとめられます。日本語はUTF-8のバイト列では通常1文字が複数バイトになるため、モードや文字によって必要なビット数が異なります。</p></details>
          <details className="edu-question"><summary>誤り訂正レベルHなら、QRの30%を自由に隠してもいい？</summary><p>いいえ。コードワードの復元率の目安であり、壊れた領域や読み取り環境によって結果が変わります。機能パターンと余白は特に重要です。</p></details>
          <h3>参考資料</h3>
          <ul className="edu-references">
            <li><a href="https://www.qrcode.com/about/" target="_blank" rel="noopener noreferrer">デンソーウェーブ：QRコードとは</a></li>
            <li><a href="https://www.qrcode.com/about/version.html" target="_blank" rel="noopener noreferrer">QRコードの情報量とバージョン</a></li>
            <li><a href="https://www.qrcode.com/about/error_correction.html" target="_blank" rel="noopener noreferrer">誤り訂正機能について</a></li>
            <li><a href="https://www.thonky.com/qr-code-tutorial/" target="_blank" rel="noopener noreferrer">Thonky：QR Code Tutorial（英語・詳細な実装手順）</a></li>
          </ul>
          <p>QRコードは株式会社デンソーウェーブの登録商標です。</p>
          <a className="edu-back" href={import.meta.env.BASE_URL}>MakerでQRコードを生成する</a>
        </section>
      </main>
    </SiteLayout>
  );
}
