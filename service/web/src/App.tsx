import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import "./App.css";
import Editor from "./components/Editor";
import OCR from "./components/OCR";
import Translate from "./components/Translate";

type Tab = "editor" | "ocr" | "translate";

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("editor");
  const [image, setImage] = useState<string | null>(null);

  // Clipboard paste handler
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const file = e.clipboardData?.files?.[0];
      if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => setImage(reader.result as string);
        reader.readAsDataURL(file);
        setActiveTab("editor");
      }
    };
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, []);

  // Listen for Alt+Z screenshot from Tauri backend
  useEffect(() => {
    const unlisten = listen<string>("screenshot-captured", (event) => {
      setImage(`data:image/png;base64,${event.payload}`);
      setActiveTab("editor");
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);


  const handleOpenImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/bmp,image/webp";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => setImage(reader.result as string);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleCaptureScreen = async () => {
    try {
      const b64 = await invoke<string>("capture_screen");
      setImage(`data:image/png;base64,${b64}`);
      setActiveTab("editor");
    } catch (e) {
      console.error("Screenshot failed:", e);
      // Fallback to file open
      handleOpenImage();
    }
  };


  return (
    <div className="app">
      <header className="toolbar">
        <div className="toolbar-left">
          <h1 className="logo">Snow Shot</h1>
          <button className="btn btn-primary" onClick={handleCaptureScreen}>
            📷 截图
          </button>
          <button className="btn" onClick={handleOpenImage}>
            📂 打开
          </button>
          <span className="hint">Ctrl+V 粘贴</span>
        </div>
        <nav className="tabs">
          <button
            className={activeTab === "editor" ? "tab active" : "tab"}
            onClick={() => setActiveTab("editor")}
          >
            ✏️ 编辑
          </button>
          <button
            className={activeTab === "ocr" ? "tab active" : "tab"}
            onClick={() => setActiveTab("ocr")}
          >
            🔍 OCR
          </button>
          <button
            className={activeTab === "translate" ? "tab active" : "tab"}
            onClick={() => setActiveTab("translate")}
          >
            🌐 翻译
          </button>
        </nav>
      </header>

      <main className="main">
        {activeTab === "editor" && <Editor image={image} />}
        {activeTab === "ocr" && <OCR image={image} />}
        {activeTab === "translate" && <Translate />}
      </main>
    </div>
  );
}

export default App;
