import { useState } from "react";
import ReactMarkdown from "react-markdown";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [user, setUser] = useState(null);
  const [authPage, setAuthPage] = useState("login");
  const [authData, setAuthData] = useState({ name: "", email: "", password: "", level: "beginner" });
  const [authError, setAuthError] = useState("");
  const [page, setPage] = useState("chat");
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState("beginner");
  const [quizTopic, setQuizTopic] = useState("");
  const [quizLevel, setQuizLevel] = useState("beginner");
  const [quizCount, setQuizCount] = useState(3);
  const [quiz, setQuiz] = useState(null);
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);
  const [uploadMsg, setUploadMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleAuth = async () => {
    setAuthError("");
    const url = authPage === "login" ? `${API}/auth/login` : `${API}/auth/register`;
    const body = authPage === "login"
      ? { email: authData.email, password: authData.password }
      : authData;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.detail); return; }
      setUser(data);
      setLevel(data.level);
      setQuizLevel(data.level);
    } catch {
      setAuthError("Cannot connect to server. Is the backend running?");
    }
  };

  const loadHistory = async () => {
    const res = await fetch(`${API}/auth/history/${user.user_id}`);
    const data = await res.json();
    setHistory(data);
    setPage("history");
  };

  const sendMessage = async () => {
    if (!question.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, question, level }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "bot", text: data.answer }]);
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "Error connecting to server." }]);
    }
    setLoading(false);
  };

  const uploadPDF = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setUploadMsg("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(`${API}/upload/`, { method: "POST", body: formData });
      const data = await res.json();
      setUploadMsg(`✅ ${data.filename} (${data.chunks_indexed} chunks)`);
    } catch {
      setUploadMsg("❌ Upload failed");
    }
    setUploading(false);
  };

  const generateQuiz = async () => {
    if (!quizTopic.trim()) return;
    setLoading(true);
    setQuiz(null);
    setSelected({});
    setSubmitted(false);
    try {
      const res = await fetch(`${API}/quiz/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, topic: quizTopic, level: quizLevel, count: quizCount }),
      });
      const data = await res.json();
      setQuiz(data);
    } catch { alert("Error generating quiz"); }
    setLoading(false);
  };

  const submitQuiz = async () => {
    let correct = 0;
    quiz.questions.forEach((q, i) => { if (selected[i] === q.answer) correct++; });
    const finalScore = Math.round((correct / quiz.questions.length) * 100);
    setScore(finalScore);
    setSubmitted(true);
    await fetch(`${API}/quiz/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.user_id, topic: quizTopic, score: finalScore }),
    });
  };

  // ─── STYLES ───────────────────────────────────────────────
  const s = {
    app: { display: "flex", height: "100vh", background: "#0f0f10", color: "#ececec", fontFamily: "'Segoe UI', sans-serif", overflow: "hidden" },
    sidebar: { width: "240px", background: "#171717", borderRight: "1px solid #2a2a2a", display: "flex", flexDirection: "column", padding: "20px 12px" },
    sideTitle: { color: "#a78bfa", fontWeight: "700", fontSize: "15px", marginBottom: "4px", paddingLeft: "8px" },
    sideSub: { color: "#555", fontSize: "11px", paddingLeft: "8px", marginBottom: "24px" },
    sideBtn: (active) => ({
      display: "flex", alignItems: "center", gap: "10px",
      padding: "10px 12px", borderRadius: "8px", cursor: "pointer", border: "none",
      background: active ? "#2a2a3a" : "transparent",
      color: active ? "#a78bfa" : "#888",
      fontSize: "14px", fontFamily: "inherit", width: "100%", textAlign: "left",
      marginBottom: "4px", transition: "all 0.2s"
    }),
    main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
    topbar: { padding: "16px 24px", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0f0f10" },
    content: { flex: 1, overflowY: "auto", padding: "24px" },
    chatBubbleUser: {
      display: "flex", justifyContent: "flex-end", marginBottom: "20px"
    },
    chatBubbleBot: {
      display: "flex", justifyContent: "flex-start", marginBottom: "20px", gap: "12px"
    },
    userMsg: {
      background: "#a78bfa", color: "#fff", padding: "12px 16px",
      borderRadius: "18px 18px 4px 18px", maxWidth: "70%",
      fontSize: "14px", lineHeight: "1.6"
    },
    botMsg: {
      background: "#1e1e1e", color: "#ececec", padding: "16px 18px",
      borderRadius: "4px 18px 18px 18px", maxWidth: "75%",
      fontSize: "14px", lineHeight: "1.8", border: "1px solid #2a2a2a"
    },
    avatar: {
      width: "32px", height: "32px", borderRadius: "50%",
      background: "#a78bfa22", border: "1px solid #a78bfa44",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: "16px", flexShrink: 0, marginTop: "4px"
    },
    inputBar: { padding: "16px 24px", borderTop: "1px solid #1e1e1e", background: "#0f0f10" },
    inputWrap: { display: "flex", gap: "10px", alignItems: "flex-end", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "8px 12px" },
    textarea: { flex: 1, background: "transparent", border: "none", outline: "none", color: "#ececec", fontSize: "14px", fontFamily: "inherit", resize: "none", maxHeight: "120px", minHeight: "24px", lineHeight: "1.6" },
    sendBtn: { background: "#a78bfa", border: "none", borderRadius: "8px", padding: "8px 14px", color: "#fff", cursor: "pointer", fontSize: "16px", flexShrink: 0 },
    select: { background: "#1e1e1e", border: "1px solid #2a2a2a", color: "#ececec", borderRadius: "8px", padding: "6px 10px", fontSize: "13px", fontFamily: "inherit", cursor: "pointer" },
    card: { background: "#171717", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "20px", marginBottom: "16px" },
    tag: (color) => ({ display: "inline-block", padding: "2px 10px", borderRadius: "20px", fontSize: "11px", background: color + "22", color: color, border: `1px solid ${color}44` }),
  };

  // ─── AUTH PAGE ────────────────────────────────────────────
  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#0f0f10", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ width: "400px", background: "#171717", border: "1px solid #2a2a2a", borderRadius: "16px", padding: "40px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "40px", marginBottom: "8px" }}>🐍</div>
          <h2 style={{ color: "#a78bfa", margin: "0 0 4px", fontSize: "20px" }}>Python Learning Assistant</h2>
          <p style={{ color: "#555", fontSize: "13px", margin: 0 }}>{authPage === "login" ? "Welcome back!" : "Create your account"}</p>
        </div>

        <div style={{ display: "flex", background: "#1a1a1a", borderRadius: "8px", padding: "4px", marginBottom: "24px" }}>
          {["login", "register"].map(p => (
            <button key={p} onClick={() => { setAuthPage(p); setAuthError(""); }} style={{
              flex: 1, padding: "8px", border: "none", borderRadius: "6px", cursor: "pointer",
              background: authPage === p ? "#a78bfa" : "transparent",
              color: authPage === p ? "#fff" : "#666", fontSize: "13px", fontFamily: "inherit"
            }}>{p}</button>
          ))}
        </div>

        {authPage === "register" && (
          <div style={{ marginBottom: "14px" }}>
            <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Name</label>
            <input value={authData.name} onChange={(e) => setAuthData({ ...authData, name: e.target.value })}
              placeholder="Your name" style={{ width: "100%", padding: "10px 14px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#ececec", fontSize: "14px", fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
          </div>
        )}

        <div style={{ marginBottom: "14px" }}>
          <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Email</label>
          <input value={authData.email} onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
            placeholder="email@example.com" style={{ width: "100%", padding: "10px 14px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#ececec", fontSize: "14px", fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
        </div>

        <div style={{ marginBottom: "14px" }}>
          <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Password</label>
          <input type="password" value={authData.password} onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
            placeholder="••••••••" style={{ width: "100%", padding: "10px 14px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#ececec", fontSize: "14px", fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
        </div>

        {authPage === "register" && (
          <div style={{ marginBottom: "14px" }}>
            <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Level</label>
            <select value={authData.level} onChange={(e) => setAuthData({ ...authData, level: e.target.value })}
              style={{ width: "100%", padding: "10px 14px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#ececec", fontSize: "14px", fontFamily: "inherit", outline: "none" }}>
              <option value="beginner">🟢 Beginner</option>
              <option value="intermediate">🟡 Intermediate</option>
              <option value="advanced">🔴 Advanced</option>
            </select>
          </div>
        )}

        {authError && <p style={{ color: "#f85149", fontSize: "13px", margin: "0 0 12px" }}>{authError}</p>}

        <button onClick={handleAuth} style={{ width: "100%", padding: "12px", background: "#a78bfa", border: "none", borderRadius: "10px", color: "#fff", fontSize: "15px", fontFamily: "inherit", fontWeight: "600", cursor: "pointer", marginTop: "8px" }}>
          {authPage === "login" ? "Sign in →" : "Create account →"}
        </button>
      </div>
    </div>
  );

  // ─── MAIN APP ─────────────────────────────────────────────
  return (
    <div style={s.app}>

      {/* SIDEBAR */}
      <div style={s.sidebar}>
        <div style={s.sideTitle}>🐍 PyLearn</div>
        <div style={s.sideSub}>// AI Python Tutor</div>

        {[
          { id: "chat", icon: "💬", label: "Chat" },
          { id: "quiz", icon: "🧠", label: "Quiz" },
          { id: "history", icon: "📜", label: "History" },
        ].map(({ id, icon, label }) => (
          <button key={id} style={s.sideBtn(page === id)}
            onClick={id === "history" ? loadHistory : () => setPage(id)}>
            <span>{icon}</span><span>{label}</span>
          </button>
        ))}

        <div style={{ flex: 1 }} />

        <div style={{ padding: "12px", background: "#1a1a1a", borderRadius: "10px", marginBottom: "12px" }}>
          <div style={{ color: "#888", fontSize: "11px", marginBottom: "4px" }}>Signed in as</div>
          <div style={{ color: "#ececec", fontSize: "13px", fontWeight: "600" }}>{user.name}</div>
          <div style={s.tag("#a78bfa")}>{user.level}</div>
        </div>

        <button onClick={() => setUser(null)} style={{ ...s.sideBtn(false), color: "#f85149" }}>
          <span>🚪</span><span>Logout</span>
        </button>
      </div>

      {/* MAIN */}
      <div style={s.main}>

        {/* CHAT PAGE */}
        {page === "chat" && (
          <>
            <div style={s.topbar}>
              <div>
                <div style={{ color: "#ececec", fontWeight: "600", fontSize: "15px" }}>💬 Python Chat</div>
                <div style={{ color: "#555", fontSize: "12px" }}>Ask anything about Python</div>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <select value={level} onChange={(e) => setLevel(e.target.value)} style={s.select}>
                  <option value="beginner">🟢 Beginner</option>
                  <option value="intermediate">🟡 Intermediate</option>
                  <option value="advanced">🔴 Advanced</option>
                </select>
                <label style={{ background: "#1e1e1e", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "6px 12px", color: "#a78bfa", fontSize: "13px", cursor: "pointer" }}>
                  📎 PDF
                  <input type="file" accept=".pdf" onChange={uploadPDF} style={{ display: "none" }} />
                </label>
                {uploading && <span style={{ color: "#666", fontSize: "12px" }}>uploading...</span>}
                {uploadMsg && <span style={{ color: "#3fb950", fontSize: "12px" }}>{uploadMsg}</span>}
              </div>
            </div>

            <div style={s.content}>
              {messages.length === 0 && (
                <div style={{ textAlign: "center", marginTop: "80px", color: "#333" }}>
                  <div style={{ fontSize: "48px", marginBottom: "16px" }}>🐍</div>
                  <div style={{ fontSize: "18px", color: "#555", marginBottom: "8px" }}>Ask me anything about Python</div>
                  <div style={{ fontSize: "13px", color: "#333" }}>I'll adapt my answer to your level</div>
                </div>
              )}
              {messages.map((msg, i) => (
                msg.role === "user" ? (
                  <div key={i} style={s.chatBubbleUser}>
                    <div style={s.userMsg}>{msg.text}</div>
                  </div>
                ) : (
                  <div key={i} style={s.chatBubbleBot}>
                    <div style={s.avatar}>🐍</div>
                    <div style={s.botMsg}>
                      <ReactMarkdown
                        components={{
                          code({ inline, children }) {
                            return inline
                              ? <code style={{ background: "#2a2a2a", padding: "2px 6px", borderRadius: "4px", fontSize: "13px", color: "#a78bfa" }}>{children}</code>
                              : <pre style={{ background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "16px", overflowX: "auto", fontSize: "13px", lineHeight: "1.6" }}><code style={{ color: "#e2e8f0" }}>{children}</code></pre>
                          },
                          p({ children }) { return <p style={{ margin: "0 0 10px" }}>{children}</p> },
                          ul({ children }) { return <ul style={{ margin: "8px 0", paddingLeft: "20px" }}>{children}</ul> },
                          li({ children }) { return <li style={{ marginBottom: "4px" }}>{children}</li> },
                          strong({ children }) { return <strong style={{ color: "#a78bfa" }}>{children}</strong> },
                        }}
                      >{msg.text}</ReactMarkdown>
                    </div>
                  </div>
                )
              ))}
              {loading && (
                <div style={s.chatBubbleBot}>
                  <div style={s.avatar}>🐍</div>
                  <div style={{ ...s.botMsg, color: "#555" }}>thinking...</div>
                </div>
              )}
            </div>

            <div style={s.inputBar}>
              <div style={s.inputWrap}>
                <textarea
                  style={s.textarea}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Ask a Python question... (Enter to send, Shift+Enter for new line)"
                  rows={1}
                />
                <button onClick={sendMessage} style={s.sendBtn}>➤</button>
              </div>
            </div>
          </>
        )}

        {/* QUIZ PAGE */}
        {page === "quiz" && (
          <>
            <div style={s.topbar}>
              <div>
                <div style={{ color: "#ececec", fontWeight: "600", fontSize: "15px" }}>🧠 Quiz Generator</div>
                <div style={{ color: "#555", fontSize: "12px" }}>Test your Python knowledge</div>
              </div>
            </div>
            <div style={s.content}>
              <div style={s.card}>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div style={{ flex: 1, minWidth: "180px" }}>
                    <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Topic</label>
                    <input value={quizTopic} onChange={(e) => setQuizTopic(e.target.value)}
                      placeholder="e.g. Python lists, loops, functions..."
                      style={{ width: "100%", padding: "10px 14px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#ececec", fontSize: "14px", fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Level</label>
                    <select value={quizLevel} onChange={(e) => setQuizLevel(e.target.value)} style={s.select}>
                      <option value="beginner">🟢 Beginner</option>
                      <option value="intermediate">🟡 Intermediate</option>
                      <option value="advanced">🔴 Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ color: "#666", fontSize: "12px", display: "block", marginBottom: "6px" }}>Questions</label>
                    <select value={quizCount} onChange={(e) => setQuizCount(Number(e.target.value))} style={s.select}>
                      <option value={3}>3</option>
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                    </select>
                  </div>
                  <button onClick={generateQuiz} style={{ padding: "10px 24px", background: "#a78bfa", border: "none", borderRadius: "8px", color: "#fff", fontSize: "14px", fontFamily: "inherit", fontWeight: "600", cursor: "pointer" }}>
                    Generate →
                  </button>
                </div>
              </div>

              {loading && <div style={{ textAlign: "center", color: "#555", padding: "40px" }}>🧠 Generating quiz...</div>}

              {quiz && quiz.questions && quiz.questions.map((q, i) => (
                <div key={i} style={s.card}>
                  <p style={{ color: "#a78bfa", fontWeight: "600", marginBottom: "14px" }}>Q{i + 1}. {q.question}</p>
                  {q.options.map((opt, j) => {
                    const letter = opt[0];
                    const isSelected = selected[i] === letter;
                    const isCorrect = submitted && letter === q.answer;
                    const isWrong = submitted && isSelected && letter !== q.answer;
                    return (
                      <label key={j} style={{
                        display: "flex", alignItems: "center", gap: "10px",
                        padding: "10px 14px", borderRadius: "8px", marginBottom: "8px", cursor: submitted ? "default" : "pointer",
                        background: isCorrect ? "#3fb95022" : isWrong ? "#f8514922" : isSelected ? "#a78bfa22" : "#1a1a1a",
                        border: `1px solid ${isCorrect ? "#3fb950" : isWrong ? "#f85149" : isSelected ? "#a78bfa" : "#2a2a2a"}`,
                      }}>
                        <input type="radio" name={`q${i}`} value={letter}
                          onChange={() => setSelected({ ...selected, [i]: letter })}
                          disabled={submitted} style={{ accentColor: "#a78bfa" }} />
                        <span style={{ color: "#ececec", fontSize: "14px" }}>{opt}</span>
                        {isCorrect && <span style={{ marginLeft: "auto", color: "#3fb950" }}>✅</span>}
                        {isWrong && <span style={{ marginLeft: "auto", color: "#f85149" }}>❌</span>}
                      </label>
                    );
                  })}
                  {submitted && (
                    <div style={{ marginTop: "10px", padding: "10px 14px", background: "#1a1a1a", borderRadius: "8px", fontSize: "13px", color: "#888" }}>
                      💡 {q.explanation}
                    </div>
                  )}
                </div>
              ))}

              {quiz && quiz.questions && !submitted && (
                <button onClick={submitQuiz} style={{ width: "100%", padding: "14px", background: "#3fb950", border: "none", borderRadius: "10px", color: "#fff", fontSize: "15px", fontFamily: "inherit", fontWeight: "600", cursor: "pointer" }}>
                  Submit Quiz →
                </button>
              )}

              {submitted && (
                <div style={{ ...s.card, textAlign: "center" }}>
                  <div style={{ fontSize: "48px", marginBottom: "12px" }}>{score >= 80 ? "🏆" : score >= 50 ? "👍" : "📚"}</div>
                  <h2 style={{ color: "#a78bfa", margin: "0 0 8px" }}>Score: {score}%</h2>
                  <p style={{ color: "#666", fontSize: "13px", marginBottom: "20px" }}>
                    {score >= 80 ? "Excellent work!" : score >= 50 ? "Good effort, keep practicing!" : "Keep studying, you'll get there!"}
                  </p>
                  <button onClick={() => { setQuiz(null); setSubmitted(false); setSelected({}); setQuizTopic(""); }}
                    style={{ padding: "10px 24px", background: "#a78bfa", border: "none", borderRadius: "8px", color: "#fff", fontSize: "14px", fontFamily: "inherit", fontWeight: "600", cursor: "pointer" }}>
                    Try Another Quiz
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* HISTORY PAGE */}
        {page === "history" && (
          <>
            <div style={s.topbar}>
              <div>
                <div style={{ color: "#ececec", fontWeight: "600", fontSize: "15px" }}>📜 Conversation History</div>
                <div style={{ color: "#555", fontSize: "12px" }}>Your last 20 conversations</div>
              </div>
            </div>
            <div style={s.content}>
              {history.length === 0 && (
                <div style={{ textAlign: "center", color: "#333", marginTop: "80px" }}>
                  <div style={{ fontSize: "40px", marginBottom: "12px" }}>📭</div>
                  <div style={{ color: "#555" }}>No history yet — start chatting!</div>
                </div>
              )}
              {history.map((h, i) => (
                <div key={i} style={s.card}>
                  <div style={{ color: "#444", fontSize: "11px", marginBottom: "10px" }}>🕐 {h.date}</div>
                  <div style={{ color: "#a78bfa", fontSize: "14px", fontWeight: "600", marginBottom: "10px" }}>Q: {h.question}</div>
                  <div style={{ color: "#888", fontSize: "13px", lineHeight: "1.6" }}>
                    <ReactMarkdown>{h.answer}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
}