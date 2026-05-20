import { useState } from "react";
import { createWorker } from "tesseract.js";

interface Props {
  image: string | null;
}

export default function OCR({ image }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lang, setLang] = useState("chi_sim+eng");

  const handleOCR = async () => {
    if (!image) return;
    setLoading(true);
    setProgress(0);
    setText("");

    try {
      const worker = await createWorker(lang, 1, {
        logger: (m: { status: string; progress: number }) => {
          if (m.status === "recognizing text") {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      const { data } = await worker.recognize(image);
      setText(data.text);
      await worker.terminate();
    } catch (err) {
      setText("OCR 识别失败: " + (err as Error).message);
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="ocr-layout">
      {!image ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h2>请先打开图片</h2>
          <p>在编辑标签页中打开图片后，再切换到 OCR 进行文字识别</p>
        </div>
      ) : (
        <>
          <div className="ocr-sidebar">
            <img
              src={image}
              alt="source"
              className="ocr-preview"
            />
          </div>
          <div className="ocr-main">
            <div className="ocr-controls">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="select"
              >
                <option value="chi_sim+eng">中文简体 + English</option>
                <option value="chi_sim">中文简体</option>
                <option value="eng">English</option>
                <option value="jpn">日本語</option>
                <option value="kor">한국어</option>
              </select>
              <button
                className="btn btn-primary"
                onClick={handleOCR}
                disabled={loading}
              >
                {loading ? `识别中 ${progress}%` : "开始识别"}
              </button>
              {text && (
                <button className="btn" onClick={handleCopy}>
                  复制结果
                </button>
              )}
            </div>
            {loading && (
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
            <textarea
              className="ocr-result"
              value={text}
              readOnly
              placeholder="识别结果将显示在这里..."
              rows={15}
            />
          </div>
        </>
      )}
    </div>
  );
}
