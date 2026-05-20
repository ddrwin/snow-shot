import { useState } from "react";

export default function Translate() {
  const [sourceText, setSourceText] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("zh-CN");

  const langs: Record<string, string> = {
    auto: "自动检测",
    "zh-CN": "中文",
    "en": "English",
    "ja": "日本語",
    "ko": "한국어",
    "fr": "Français",
    "de": "Deutsch",
    "es": "Español",
    "ru": "Русский",
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setLoading(true);
    setResult("");

    try {
      // Use MyMemory API (free, no key needed for limited use)
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sourceText)}&langpair=${sourceLang}|${targetLang}`;
      const res = await fetch(url);
      const data = await res.json();
      setResult(data.responseData?.translatedText || "翻译失败");
    } catch (err) {
      setResult("翻译请求失败: " + (err as Error).message);
    }
    setLoading(false);
  };

  return (
    <div className="translate-layout">
      <div className="translate-panels">
        <div className="translate-panel">
          <div className="panel-header">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="select"
            >
              {Object.entries(langs).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="translate-textarea"
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="输入要翻译的文本..."
            rows={8}
          />
        </div>
        <div className="translate-mid">
          <button
            className="btn btn-primary btn-large"
            onClick={handleTranslate}
            disabled={loading || !sourceText.trim()}
          >
            {loading ? "翻译中..." : "→ 翻译"}
          </button>
        </div>
        <div className="translate-panel">
          <div className="panel-header">
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="select"
            >
              {Object.entries(langs)
                .filter(([k]) => k !== "auto")
                .map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
            </select>
          </div>
          <textarea
            className="translate-textarea"
            value={result}
            readOnly
            placeholder="翻译结果..."
            rows={8}
          />
        </div>
      </div>
    </div>
  );
}
