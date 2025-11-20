"use client";

import { useMemo, useState } from "react";

type GeneratedComment = {
  text: string;
};

export default function HomePage() {
  const [videoUrl, setVideoUrl] = useState("");
  const [topic, setTopic] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [tone, setTone] = useState("curious");
  const [count, setCount] = useState(8);
  const [comments, setComments] = useState<GeneratedComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disabled = useMemo(() => {
    return !topic.trim() || !creatorName.trim();
  }, [topic, creatorName]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl, topic, creatorName, tone, count }),
      });
      if (!res.ok) throw new Error("Failed to generate comments");
      const data = (await res.json()) as { comments: GeneratedComment[] };
      setComments(data.comments);
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleCopyAll() {
    const text = comments.map((c) => c.text).join("\n\n");
    navigator.clipboard.writeText(text);
  }

  return (
    <main className="container">
      <section className="card">
        <h1>Benable TikTok Comment Agent</h1>
        <p className="muted">
          Generates relevant, non-spammy comments that include the word
          <strong> benable</strong> and spark curiosity.
        </p>
        <form onSubmit={handleGenerate} className="grid">
          <label className="field">
            <span>Video URL (optional)</span>
            <input
              placeholder="https://www.tiktok.com/@user/video/123..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Video topic or key detail</span>
            <input
              placeholder="e.g., makeup recs for oily skin, micro-influencer tips"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Creator name (no @)</span>
            <input
              placeholder="e.g., sophie, travelwithmax"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Tone</span>
            <select value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="curious">Curious</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="helpful">Helpful</option>
              <option value="expert">Expert</option>
              <option value="minimal">Minimal</option>
            </select>
          </label>

          <label className="field">
            <span>How many comments?</span>
            <input
              type="number"
              min={3}
              max={20}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </label>

          <div className="actions">
            <button disabled={disabled || loading} type="submit">
              {loading ? "Generating..." : "Generate"}
            </button>
            <button
              type="button"
              className="secondary"
              onClick={handleCopyAll}
              disabled={!comments.length}
            >
              Copy all
            </button>
          </div>
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      {!!comments.length && (
        <section className="card">
          <h2>Suggestions</h2>
          <ul className="list">
            {comments.map((c, i) => (
              <li key={i} className="comment">
                <p>{c.text}</p>
                <div className="comment-actions">
                  <button
                    onClick={() => navigator.clipboard.writeText(c.text)}
                  >
                    Copy
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="footer">
        <p className="muted small">
          Tip: Don?t tag @Benable. Make it personal and specific to the video.
        </p>
      </footer>
    </main>
  );
}
