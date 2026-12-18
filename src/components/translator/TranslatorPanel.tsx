"use client";

import { ArrowRight, AudioLines, Languages, LoaderCircle, Mic, Square, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type BrowserSpeechRecognitionResult = {
  isFinal: boolean;
  0: {
    transcript: string;
  };
};

type BrowserSpeechRecognitionEvent = {
  results: ArrayLike<BrowserSpeechRecognitionResult>;
};

type BrowserSpeechRecognitionErrorEvent = {
  error: string;
};

type BrowserSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

const TranslatorPanel = () => {
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const finalTranscriptRef = useRef("");

  const [sourceText, setSourceText] = useState("");
  const [recognizedText, setRecognizedText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] =
    useState<boolean | null>(null);
  const [speechSynthesisSupported, setSpeechSynthesisSupported] =
    useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [autoSpeakMuted, setAutoSpeakMuted] = useState(false);

  const isIosDevice = useCallback(() => {
    if (typeof navigator === "undefined") {
      return false;
    }

    return /iPad|iPhone|iPod/.test(navigator.userAgent);
  }, []);

  const speakTranslation = useCallback((text: string) => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
  }, []);

  const translateText = useCallback(
    async (value: string) => {
      const normalizedValue = value.trim();

      if (!normalizedValue) {
        setError("请先输入或录入你想翻译的内容。");
        setTranslatedText("");
        return;
      }

      setIsTranslating(true);
      setError("");

      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: normalizedValue,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || "翻译失败，请稍后再试。");
        }

        const englishText =
          typeof data?.translatedText === "string" ? data.translatedText : "";

        if (!englishText) {
          throw new Error("没有拿到有效的翻译结果。");
        }

        setRecognizedText(normalizedValue);
        setTranslatedText(englishText);

        if (autoSpeak && !autoSpeakMuted && speechSynthesisSupported) {
          speakTranslation(englishText);
        }
      } catch (translationError) {
        const message =
          translationError instanceof Error
            ? translationError.message
            : "翻译失败，请稍后再试。";
        setError(message);
        setTranslatedText("");
      } finally {
        setIsTranslating(false);
      }
    },
    [autoSpeak, autoSpeakMuted, speakTranslation, speechSynthesisSupported]
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setSpeechSynthesisSupported(
      "speechSynthesis" in window &&
        typeof SpeechSynthesisUtterance !== "undefined"
    );

    const browserWindow = window as Window & {
      SpeechRecognition?: BrowserSpeechRecognitionConstructor;
      webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
    };

    const SpeechRecognitionConstructor =
      browserWindow.SpeechRecognition ||
      browserWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      setSpeechRecognitionSupported(false);
      if (isIosDevice()) {
        setError("当前 iPhone 浏览器不支持语音识别，请手动输入中文。");
      }
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.lang = "zh-CN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      finalTranscriptRef.current = "";
      setIsListening(true);
      setError("");
      setInterimText("");
      setRecognizedText("");
    };

    recognition.onresult = (event) => {
      let nextFinalText = "";
      let nextInterimText = "";

      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript ?? "";

        if (result.isFinal) {
          nextFinalText += transcript;
        } else {
          nextInterimText += transcript;
        }
      }

      finalTranscriptRef.current = nextFinalText.trim();
      setRecognizedText(nextFinalText.trim());
      setInterimText(nextInterimText.trim());
      setSourceText(`${nextFinalText}${nextInterimText}`.trim());
    };

    recognition.onerror = (event) => {
      setIsListening(false);

      if (event.error === "not-allowed") {
        setError("麦克风权限未开启，请先允许浏览器使用麦克风。");
        return;
      }

      if (event.error === "no-speech") {
        setError("没有识别到语音内容，可以再试一次。");
        return;
      }

      setError("语音识别失败，请稍后再试。");
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText("");

      const finalText = finalTranscriptRef.current.trim();

      if (finalText) {
        setSourceText(finalText);
        setRecognizedText(finalText);
        void translateText(finalText);
      }
    };

    recognitionRef.current = recognition;
    setSpeechRecognitionSupported(true);

    return () => {
      recognition.stop();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isIosDevice, translateText]);

  const handleVoiceInput = () => {
    setError("");

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setError(
        "当前页面不是安全上下文。iPhone 上语音识别通常需要 HTTPS；如果你是用手机访问电脑本地地址，请改成 HTTPS 域名或隧道地址。"
      );
      return;
    }

    if (!recognitionRef.current) {
      setError("当前浏览器暂不支持语音识别，请使用手动输入。");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      return;
    }

    try {
      recognitionRef.current.start();
    } catch (startError) {
      const message =
        startError instanceof DOMException
          ? startError.name
          : startError instanceof Error
            ? startError.message
            : "";

      if (/notallowed/i.test(message)) {
        setError(
          "语音识别启动失败。请确认 Safari 麦克风权限已开启，且不是从 iPhone 主屏幕以独立模式打开页面。"
        );
        return;
      }

      if (/invalidstate/i.test(message)) {
        setError("语音识别正在启动中，请稍等一下再试。");
        return;
      }

      setError("语音识别启动失败，请稍后再试。");
    }
  };

  const handleClear = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    finalTranscriptRef.current = "";
    setSourceText("");
    setRecognizedText("");
    setInterimText("");
    setTranslatedText("");
    setError("");
    setIsListening(false);
  };

  const handleToggleAutoSpeakMute = () => {
    const nextMuted = !autoSpeakMuted;

    setAutoSpeakMuted(nextMuted);

    if (
      nextMuted &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <main className="workspace max-w-6xl space-y-5 sm:space-y-7">
      <div>
        <h1 className="page-title flex items-center gap-3">
          <Languages className="text-mint" size={28} aria-hidden /> 翻译助手
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          输入中文，或直接说话。录音结束后自动翻译成英文。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
        <section className="panel flex flex-col gap-4">
          <div className="-mt-2 flex items-center justify-between gap-2">
            <label htmlFor="source-text" className="section-title">中文输入</label>
            <button type="button" onClick={handleClear} className="btn btn-ghost -mr-2 px-2">
              <X size={17} aria-hidden /> 清空
            </button>
          </div>
          <textarea
            id="source-text"
            value={sourceText}
            onChange={(event) => setSourceText(event.target.value)}
            placeholder="比如：请问最近的地铁站怎么走？"
            className="field min-h-32 flex-1 resize-y leading-7 md:min-h-60 md:text-base md:leading-7"
          />
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-pressed={isListening}
              disabled={speechRecognitionSupported === false}
              className={`btn px-2 ${isListening ? "btn-danger" : "btn-secondary"}`}
            >
              {isListening ? <Square size={17} aria-hidden /> : <Mic size={18} aria-hidden />}
              {isListening ? "结束录音" : "语音录入"}
            </button>
            <button
              type="button"
              onClick={() => void translateText(sourceText)}
              disabled={isTranslating}
              className="btn btn-primary px-2"
            >
              {isTranslating ? "翻译中" : "翻译成英文"}
              {isTranslating ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
            </button>
          </div>
          {speechRecognitionSupported === false && !error && (
            <p className="text-sm leading-6 text-amber-200">当前浏览器不支持语音识别，请手动输入中文。</p>
          )}
          {error && <p role="alert" className="notice-error">{error}</p>}
        </section>

        <section className="panel flex flex-col gap-4 bg-gradient-to-br from-mint/[0.05] to-transparent">
          <div className="-mt-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="section-title">英文译文</h2>
            <button
              type="button"
              onClick={() => speakTranslation(translatedText)}
              disabled={!translatedText || !speechSynthesisSupported}
              className="btn btn-ghost -mr-2 px-2 text-mint"
            >
              <Volume2 size={18} aria-hidden /> 播放英文
            </button>
          </div>
          <div
            role="status"
            aria-busy={isTranslating}
            className="min-h-28 flex-1 whitespace-pre-wrap rounded-xl bg-ink/50 px-4 py-3 leading-7 [overflow-wrap:anywhere] md:min-h-60"
          >
            {translatedText ? (
              <p lang="en">{translatedText}</p>
            ) : (
              <p className="text-slate-400">{isTranslating ? "正在翻译…" : "翻译结果会显示在这里。"}</p>
            )}
          </div>
          {speechSynthesisSupported ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(event) => setAutoSpeak(event.target.checked)}
                  className="size-4 accent-mint"
                />
                自动朗读
              </label>
              <button
                type="button"
                onClick={handleToggleAutoSpeakMute}
                aria-pressed={autoSpeakMuted}
                className={`btn btn-ghost -mr-2 px-2 ${autoSpeakMuted ? "text-amber-300" : ""}`}
              >
                {autoSpeakMuted ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
                {autoSpeakMuted ? "恢复自动播放" : "临时静音"}
              </button>
            </div>
          ) : (
            <p className="text-sm leading-6 text-slate-400">当前浏览器不支持语音播放。</p>
          )}
        </section>
      </div>

      {(isListening || interimText || recognizedText) && (
        <section className="panel space-y-3">
          <h2 className="section-title">
            <AudioLines size={20} className="text-mint" aria-hidden />
            {isListening ? "实时识别" : "识别结果"}
          </h2>
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300 [overflow-wrap:anywhere]">
            {recognizedText}
            <span className="text-mint">{interimText}</span>
            {!recognizedText && !interimText && "请开始说话…"}
          </p>
        </section>
      )}
    </main>
  );
};

export default TranslatorPanel;
