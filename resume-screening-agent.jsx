import { useState, useRef } from "react";

const API_URL = "https://api.anthropic.com/v1/messages";

const SYSTEM_PROMPT = `你是一位专业的人力资源顾问和简历筛选专家。你的任务是根据职位描述（JD）对候选人简历进行全面评估。

请严格按照以下JSON格式返回评估结果，不要输出任何其他内容：
{
  "name": "候选人姓名（从简历中提取，如无则写'未知候选人'）",
  "overall_score": 数字(0-100),
  "recommendation": "强烈推荐" | "推荐" | "待定" | "不推荐",
  "dimensions": {
    "skills": { "score": 数字(0-100), "comment": "简短评语" },
    "experience": { "score": 数字(0-100), "comment": "简短评语" },
    "education": { "score": 数字(0-100), "comment": "简短评语" },
    "potential": { "score": 数字(0-100), "comment": "简短评语" }
  },
  "strengths": ["优势1", "优势2", "优势3"],
  "red_flags": ["风险点1", "风险点2"],
  "summary": "2-3句话的综合评价",
  "interview_questions": [
    { "question": "问题内容", "purpose": "考察目的" },
    { "question": "问题内容", "purpose": "考察目的" },
    { "question": "问题内容", "purpose": "考察目的" }
  ]
}`;

const COLORS = {
  "强烈推荐": { bg: "var(--color-background-success)", text: "var(--color-text-success)", border: "var(--color-border-success)" },
  "推荐": { bg: "var(--color-background-info)", text: "var(--color-text-info)", border: "var(--color-border-info)" },
  "待定": { bg: "var(--color-background-warning)", text: "var(--color-text-warning)", border: "var(--color-border-warning)" },
  "不推荐": { bg: "var(--color-background-danger)", text: "var(--color-text-danger)", border: "var(--color-border-danger)" },
};

function ScoreBar({ score, color = "var(--color-border-info)" }) {
  return (
    <div style={{ height: 6, background: "var(--color-background-secondary)", borderRadius: 3, overflow: "hidden" }}>
      <div style={{
        height: "100%", width: `${score}%`,
        background: score >= 80 ? "var(--color-border-success)" : score >= 60 ? "var(--color-border-info)" : score >= 40 ? "var(--color-border-warning)" : "var(--color-border-danger)",
        borderRadius: 3, transition: "width 0.8s ease"
      }} />
    </div>
  );
}

function ScoreCircle({ score }) {
  const color = score >= 80 ? "var(--color-text-success)" : score >= 60 ? "var(--color-text-info)" : score >= 40 ? "var(--color-text-warning)" : "var(--color-text-danger)";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <span style={{ fontSize: 32, fontWeight: 500, color, lineHeight: 1 }}>{score}</span>
      <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>/ 100</span>
    </div>
  );
}

function CandidateCard({ result, index }) {
  const [expanded, setExpanded] = useState(false);
  const rec = COLORS[result.recommendation] || COLORS["待定"];

  return (
    <div style={{
      background: "var(--color-background-primary)",
      border: `0.5px solid var(--color-border-tertiary)`,
      borderRadius: "var(--border-radius-lg)",
      overflow: "hidden",
      transition: "border-color 0.2s"
    }}>
      <div style={{ padding: "1rem 1.25rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            background: "var(--color-background-secondary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)",
            flexShrink: 0
          }}>
            {(result.name || "?")[0].toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <p style={{ margin: 0, fontWeight: 500, fontSize: 15, color: "var(--color-text-primary)" }}>{result.name}</p>
              <span style={{
                fontSize: 12, padding: "2px 10px", borderRadius: "var(--border-radius-md)",
                background: rec.bg, color: rec.text, border: `0.5px solid ${rec.border}`
              }}>{result.recommendation}</span>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{result.summary}</p>
          </div>
          <ScoreCircle score={result.overall_score} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px" }}>
          {Object.entries(result.dimensions).map(([key, val]) => {
            const labels = { skills: "技能匹配", experience: "工作经验", education: "教育背景", potential: "发展潜力" };
            return (
              <div key={key}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{labels[key]}</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-primary)" }}>{val.score}</span>
                </div>
                <ScoreBar score={val.score} />
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          style={{ marginTop: 14, width: "100%", fontSize: 13, padding: "6px 0", cursor: "pointer" }}
        >
          {expanded ? "收起详情 ↑" : "查看详情 ↓"}
        </button>
      </div>

      {expanded && (
        <div style={{ borderTop: "0.5px solid var(--color-border-tertiary)", padding: "1rem 1.25rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                <i className="ti ti-thumb-up" style={{ marginRight: 6, fontSize: 14 }} aria-hidden="true" />优势亮点
              </p>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {result.strengths.map((s, i) => (
                  <li key={i} style={{ fontSize: 13, color: "var(--color-text-secondary)", padding: "3px 0", display: "flex", gap: 6, alignItems: "flex-start" }}>
                    <span style={{ color: "var(--color-text-success)", marginTop: 1, flexShrink: 0 }}>✓</span>{s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                <i className="ti ti-alert-triangle" style={{ marginRight: 6, fontSize: 14 }} aria-hidden="true" />风险点
              </p>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {result.red_flags.length > 0 ? result.red_flags.map((r, i) => (
                  <li key={i} style={{ fontSize: 13, color: "var(--color-text-secondary)", padding: "3px 0", display: "flex", gap: 6, alignItems: "flex-start" }}>
                    <span style={{ color: "var(--color-text-warning)", marginTop: 1, flexShrink: 0 }}>!</span>{r}
                  </li>
                )) : <li style={{ fontSize: 13, color: "var(--color-text-tertiary)" }}>暂无明显风险点</li>}
              </ul>
            </div>
          </div>

          <div>
            <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
              <i className="ti ti-message-question" style={{ marginRight: 6, fontSize: 14 }} aria-hidden="true" />建议面试问题
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {result.interview_questions.map((q, i) => (
                <div key={i} style={{
                  background: "var(--color-background-secondary)",
                  borderRadius: "var(--border-radius-md)",
                  padding: "10px 12px"
                }}>
                  <p style={{ margin: "0 0 3px", fontSize: 13, color: "var(--color-text-primary)", fontWeight: 500 }}>Q{i + 1}. {q.question}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-tertiary)" }}>考察：{q.purpose}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {Object.entries(result.dimensions).map(([key, val]) => {
              const labels = { skills: "技能", experience: "经验", education: "学历", potential: "潜力" };
              return (
                <div key={key} style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>
                  <span style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{labels[key]}：</span>{val.comment}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResumeAgent() {
  const [step, setStep] = useState(1);
  const [jd, setJd] = useState("");
  const [resumes, setResumes] = useState([{ id: 1, text: "" }]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState("");
  const nextId = useRef(2);

  const addResume = () => {
    setResumes(prev => [...prev, { id: nextId.current++, text: "" }]);
  };

  const removeResume = (id) => {
    setResumes(prev => prev.filter(r => r.id !== id));
  };

  const updateResume = (id, text) => {
    setResumes(prev => prev.map(r => r.id === id ? { ...r, text } : r));
  };

  const screenResumes = async () => {
    const validResumes = resumes.filter(r => r.text.trim());
    if (!jd.trim() || validResumes.length === 0) {
      setError("请填写职位描述和至少一份简历");
      return;
    }
    setError("");
    setLoading(true);
    setResults([]);
    setProgress({ current: 0, total: validResumes.length });

    const newResults = [];
    for (let i = 0; i < validResumes.length; i++) {
      setProgress({ current: i + 1, total: validResumes.length });
      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            system: SYSTEM_PROMPT,
            messages: [{
              role: "user",
              content: `【职位描述（JD）】\n${jd}\n\n【候选人简历】\n${validResumes[i].text}`
            }]
          })
        });
        const data = await response.json();
        const text = data.content?.map(b => b.text || "").join("") || "";
        const clean = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(clean);
        newResults.push(parsed);
      } catch (e) {
        newResults.push({
          name: `候选人 ${i + 1}`,
          overall_score: 0,
          recommendation: "待定",
          dimensions: {
            skills: { score: 0, comment: "解析失败" },
            experience: { score: 0, comment: "解析失败" },
            education: { score: 0, comment: "解析失败" },
            potential: { score: 0, comment: "解析失败" }
          },
          strengths: [],
          red_flags: ["评估过程中发生错误，请重试"],
          summary: "评估失败，请检查简历内容后重试。",
          interview_questions: []
        });
      }
    }

    const sorted = [...newResults].sort((a, b) => b.overall_score - a.overall_score);
    setResults(sorted);
    setLoading(false);
    setStep(3);
  };

  const reset = () => {
    setStep(1);
    setJd("");
    setResumes([{ id: 1, text: "" }]);
    setResults([]);
    setError("");
  };

  const recCount = (label) => results.filter(r => r.recommendation === label).length;

  return (
    <div style={{ padding: "1.5rem 0", maxWidth: 720, margin: "0 auto" }}>
      <h2 className="sr-only">招聘简历筛选 Agent</h2>

      <div style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <i className="ti ti-users" style={{ fontSize: 20, color: "var(--color-text-secondary)" }} aria-hidden="true" />
          <span style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>简历筛选 Agent</span>
        </div>
        <div style={{ display: "flex", gap: 0 }}>
          {[
            { n: 1, label: "填写 JD" },
            { n: 2, label: "上传简历" },
            { n: 3, label: "查看结果" }
          ].map((s, i) => (
            <div key={s.n} style={{ display: "flex", alignItems: "center" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
                borderRadius: "var(--border-radius-md)",
                background: step === s.n ? "var(--color-background-info)" : "transparent"
              }}>
                <span style={{
                  width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 11, fontWeight: 500,
                  background: step >= s.n ? "var(--color-border-info)" : "var(--color-background-secondary)",
                  color: step >= s.n ? "white" : "var(--color-text-tertiary)"
                }}>{s.n}</span>
                <span style={{
                  fontSize: 13,
                  color: step === s.n ? "var(--color-text-info)" : "var(--color-text-tertiary)"
                }}>{s.label}</span>
              </div>
              {i < 2 && <span style={{ color: "var(--color-border-tertiary)", fontSize: 14 }}>→</span>}
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div>
          <div style={{
            background: "var(--color-background-primary)",
            border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "var(--border-radius-lg)", padding: "1.25rem"
          }}>
            <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
              <i className="ti ti-file-description" style={{ marginRight: 6 }} aria-hidden="true" />职位描述（JD）
            </p>
            <p style={{ margin: "0 0 10px", fontSize: 12, color: "var(--color-text-tertiary)" }}>
              包括：职位名称、岗位职责、任职要求、技能栈、学历要求等，描述越详细筛选越精准
            </p>
            <textarea
              value={jd}
              onChange={e => setJd(e.target.value)}
              placeholder={`示例：\n职位：高级前端工程师\n\n岗位职责：\n1. 负责公司核心产品的前端架构设计和开发\n2. 推动技术选型，制定前端规范\n\n任职要求：\n- 3年以上前端开发经验\n- 精通 React/Vue，熟悉 TypeScript\n- 有大型项目架构经验优先\n- 本科及以上学历`}
              style={{
                width: "100%", minHeight: 220, fontSize: 13, resize: "vertical",
                padding: "10px 12px", boxSizing: "border-box",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-md)",
                background: "var(--color-background-secondary)",
                color: "var(--color-text-primary)",
                lineHeight: 1.6, fontFamily: "var(--font-sans)"
              }}
            />
            <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => jd.trim() ? setStep(2) : setError("请先填写职位描述")}
                style={{ padding: "8px 20px", fontSize: 13, cursor: "pointer" }}
              >
                下一步：添加简历 →
              </button>
            </div>
            {error && <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--color-text-danger)" }}>{error}</p>}
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 12 }}>
            {resumes.map((resume, i) => (
              <div key={resume.id} style={{
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-lg)", padding: "1.25rem"
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                    <i className="ti ti-user" style={{ marginRight: 6, fontSize: 14 }} aria-hidden="true" />候选人 {i + 1}
                  </p>
                  {resumes.length > 1 && (
                    <button
                      onClick={() => removeResume(resume.id)}
                      style={{ fontSize: 12, padding: "3px 10px", cursor: "pointer", color: "var(--color-text-danger)" }}
                    >
                      <i className="ti ti-trash" style={{ fontSize: 13 }} aria-hidden="true" /> 删除
                    </button>
                  )}
                </div>
                <textarea
                  value={resume.text}
                  onChange={e => updateResume(resume.id, e.target.value)}
                  placeholder="粘贴简历原文（支持文字格式，包括姓名、教育经历、工作经历、项目经验、技能等）..."
                  style={{
                    width: "100%", minHeight: 160, fontSize: 13, resize: "vertical",
                    padding: "10px 12px", boxSizing: "border-box",
                    border: "0.5px solid var(--color-border-tertiary)",
                    borderRadius: "var(--border-radius-md)",
                    background: "var(--color-background-secondary)",
                    color: "var(--color-text-primary)",
                    lineHeight: 1.6, fontFamily: "var(--font-sans)"
                  }}
                />
                <p style={{ margin: "6px 0 0", fontSize: 11, color: "var(--color-text-tertiary)" }}>
                  {resume.text.length} 字符
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            <button
              onClick={addResume}
              style={{ fontSize: 13, padding: "7px 16px", cursor: "pointer" }}
            >
              <i className="ti ti-plus" style={{ marginRight: 5, fontSize: 13 }} aria-hidden="true" />添加候选人
            </button>
            <span style={{ fontSize: 12, color: "var(--color-text-tertiary)", alignSelf: "center" }}>
              已添加 {resumes.length} 位候选人
            </span>
          </div>

          {error && <p style={{ margin: "0 0 8px", fontSize: 12, color: "var(--color-text-danger)" }}>{error}</p>}

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setStep(1)} style={{ fontSize: 13, padding: "7px 16px", cursor: "pointer" }}>
              ← 返回修改 JD
            </button>
            <button
              onClick={screenResumes}
              disabled={loading}
              style={{ fontSize: 13, padding: "8px 20px", cursor: loading ? "not-allowed" : "pointer", flex: 1 }}
            >
              {loading
                ? `筛选中... ${progress.current} / ${progress.total}`
                : `开始 AI 筛选 ${resumes.filter(r => r.text.trim()).length} 位候选人 ↗`}
            </button>
          </div>

          {loading && (
            <div style={{ marginTop: 16, background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                  正在分析候选人 {progress.current} / {progress.total}
                </span>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>
                  {Math.round(progress.current / progress.total * 100)}%
                </span>
              </div>
              <div style={{ height: 6, background: "var(--color-border-tertiary)", borderRadius: 3 }}>
                <div style={{
                  height: "100%",
                  width: `${Math.round(progress.current / progress.total * 100)}%`,
                  background: "var(--color-border-info)",
                  borderRadius: 3, transition: "width 0.4s ease"
                }} />
              </div>
              <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--color-text-tertiary)" }}>
                AI 正在对照 JD 要求逐项评估候选人...
              </p>
            </div>
          )}
        </div>
      )}

      {step === 3 && results.length > 0 && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 16 }}>
            {[
              { label: "候选人总数", value: results.length, icon: "ti-users" },
              { label: "推荐通过", value: recCount("强烈推荐") + recCount("推荐"), icon: "ti-circle-check" },
              { label: "平均得分", value: Math.round(results.reduce((s, r) => s + r.overall_score, 0) / results.length), icon: "ti-chart-bar" },
              { label: "最高得分", value: Math.max(...results.map(r => r.overall_score)), icon: "ti-trophy" }
            ].map(card => (
              <div key={card.label} style={{
                background: "var(--color-background-secondary)",
                borderRadius: "var(--border-radius-md)",
                padding: "12px 14px"
              }}>
                <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--color-text-secondary)" }}>
                  <i className={`ti ${card.icon}`} style={{ marginRight: 5, fontSize: 13 }} aria-hidden="true" />{card.label}
                </p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{card.value}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            {["强烈推荐", "推荐", "待定", "不推荐"].map(label => {
              const c = COLORS[label];
              const count = recCount(label);
              if (count === 0) return null;
              return (
                <span key={label} style={{
                  fontSize: 12, padding: "3px 10px", borderRadius: "var(--border-radius-md)",
                  background: c.bg, color: c.text, border: `0.5px solid ${c.border}`
                }}>
                  {label} · {count}人
                </span>
              );
            })}
            <span style={{ fontSize: 12, color: "var(--color-text-tertiary)", alignSelf: "center", marginLeft: "auto" }}>
              按综合得分排序
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
            {results.map((r, i) => (
              <CandidateCard key={i} result={r} index={i} />
            ))}
          </div>

          <button
            onClick={reset}
            style={{ fontSize: 13, padding: "8px 20px", cursor: "pointer", width: "100%" }}
          >
            <i className="ti ti-refresh" style={{ marginRight: 6, fontSize: 13 }} aria-hidden="true" />重新开始新一轮筛选
          </button>
        </div>
      )}
    </div>
  );
}
