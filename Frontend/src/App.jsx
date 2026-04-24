import { useState, useEffect, useRef } from "react";
import "prismjs/themes/prism-tomorrow.css";
import Editor from "react-simple-code-editor";
import Prism from "prismjs";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { Loader2, Zap, Code2, Sparkles, Copy, Check, RotateCcw, Trash2 } from "lucide-react";
import "./App.css";

function App() {
  const [code, setCode] = useState(`function processUserData(user) {
  if (user != null) {
      console.log(user.name);
      return user.name;
  }
  return false;
  return true;
}`);
  const [review, setReview] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const reviewRef = useRef(null);

  useEffect(() => {
    Prism.highlightAll();
  }, []);

  useEffect(() => {
    setCharCount(code.length);
  }, [code]);

  useEffect(() => {
    if (review && reviewRef.current) {
      reviewRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [review]);

  async function reviewCode() {
    if (!code.trim()) return;

    setIsLoading(true);
    setError(null);
    setReview("");
    try {
      const response = await axios.post("http://localhost:3000/ai/get-review", {
        code,
      });

      // Handle both JSON and plain text responses
      const reviewText = response.data?.review || response.data;
      setReview(reviewText);
    } catch (err) {
      console.error("Error fetching review:", err);
      const errorMsg =
        err.response?.data?.error ||
        err.message ||
        "Failed to generate code review.";
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleCopyReview() {
    if (!review) return;
    navigator.clipboard.writeText(review);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleClearCode() {
    setCode("");
    setReview("");
    setError(null);
  }

  function handleReset() {
    setCode(`function processUserData(user) {
  if (user != null) {
      console.log(user.name);
      return user.name;
  }
  return false;
  return true;
}`);
    setReview("");
    setError(null);
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-container">
          <div className="icon-wrapper">
            <Sparkles className="icon-main" size={24} />
          </div>
          <h1>AI Code Reviewer</h1>
          <span className="badge">Pro</span>
        </div>
        <div className="header-actions">
          <button
            className="header-btn"
            onClick={handleReset}
            title="Reset to sample code"
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
          <button
            className="header-btn danger"
            onClick={handleClearCode}
            title="Clear all"
          >
            <Trash2 size={16} />
            <span>Clear</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="editor-pane">
          <div className="pane-header">
            <Code2 size={18} className="pane-icon" />
            <h2>Source Code</h2>
            <span className="char-count">{charCount} chars</span>
          </div>
          <div className="editor-wrapper">
            <Editor
              value={code}
              onValueChange={(code) => setCode(code)}
              highlight={(code) =>
                Prism.highlight(code, Prism.languages.javascript, "javascript")
              }
              padding={20}
              className="code-editor"
              style={{
                fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                fontSize: 15,
              }}
            />
          </div>
          <div className="editor-footer">
            <button
              onClick={reviewCode}
              className={`review-button ${isLoading ? "loading" : ""}`}
              disabled={isLoading || !code.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="spinner" size={18} />
                  <span>Analyzing Code...</span>
                </>
              ) : (
                <>
                  <Zap size={18} />
                  <span>Review Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="review-pane">
          <div className="pane-header">
            <Sparkles size={18} className="pane-icon" />
            <h2>AI Review</h2>
            {review && (
              <button
                className="copy-btn"
                onClick={handleCopyReview}
                title="Copy review"
              >
                {copied ? (
                  <>
                    <Check size={14} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>
          <div className="review-content" ref={reviewRef}>
            {isLoading ? (
              <div className="loading-state">
                <div className="loading-pulse"></div>
                <div className="loading-text">
                  <Sparkles size={20} className="loading-sparkle" />
                  <p>AI is analyzing your code...</p>
                </div>
                <div className="loading-bars">
                  <div className="loading-bar" style={{ animationDelay: "0s" }}></div>
                  <div className="loading-bar" style={{ animationDelay: "0.15s" }}></div>
                  <div className="loading-bar" style={{ animationDelay: "0.3s" }}></div>
                  <div className="loading-bar" style={{ animationDelay: "0.45s" }}></div>
                </div>
              </div>
            ) : error ? (
              <div className="error-state">
                <div className="error-icon">⚠️</div>
                <div className="error-content">
                  <h4>Review Failed</h4>
                  <p>{error}</p>
                  <button className="retry-btn" onClick={reviewCode}>
                    <RotateCcw size={14} />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            ) : review ? (
              <div className="review-markdown fade-in">
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                  {review}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon-wrapper">
                  <Zap size={48} className="empty-icon" />
                </div>
                <h3>Ready to analyze</h3>
                <p>
                  Paste your code on the left and hit review to get AI-powered
                  insights, bug fixes, and best practices.
                </p>
                <div className="feature-tags">
                  <span className="feature-tag">🐛 Bug Detection</span>
                  <span className="feature-tag">🔒 Security Analysis</span>
                  <span className="feature-tag">⚡ Performance Tips</span>
                  <span className="feature-tag">✨ Best Practices</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;