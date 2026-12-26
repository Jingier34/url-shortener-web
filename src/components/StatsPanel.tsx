import { useEffect, useState } from "react";
import { fetchStats, type LinkStats } from "../api";
import { formatDate } from "../format";

interface StatsPanelProps {
  code: string;
}

interface StatsResult {
  code: string;
  stats?: LinkStats;
  error?: string;
}

export default function StatsPanel({ code }: StatsPanelProps) {
  const [result, setResult] = useState<StatsResult | null>(null);

  useEffect(() => {
    // Ignore a response that arrives after the user has already moved on to another link
    let ignore = false;
    fetchStats(code)
      .then((stats) => {
        if (!ignore) setResult({ code, stats });
      })
      .catch((err: Error) => {
        if (!ignore) setResult({ code, error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [code]);

  if (!result || result.code !== code) {
    return <p>Loading stats...</p>;
  }
  if (result.error || !result.stats) {
    return <p className="error">{result.error ?? "Could not load stats."}</p>;
  }

  const { stats } = result;
  const days = Object.entries(stats.daily_clicks);
  const maxCount = Math.max(1, ...days.map(([, count]) => count));
  const trackedClicks = days.reduce((total, [, count]) => total + count, 0);

  return (
    <section className="stats-panel">
      <h2>Stats for {stats.short_code}</h2>
      <p className="url" title={stats.original_url}>
        {stats.original_url}
      </p>
      <p>
        Created {formatDate(stats.created_at)} · {stats.clicks} total clicks · Expires {formatDate(stats.expires_at)}
      </p>

      {days.length === 0 ? (
        <p>No daily click history yet.</p>
      ) : (
        <div className="chart">
          {days.map(([day, count]) => (
            <div className="chart-row" key={day}>
              <span className="chart-label">{day}</span>
              <div className="chart-track">
                <div className="chart-bar" style={{ width: `${(count / maxCount) * 100}%` }} />
              </div>
              <span className="chart-count">{count}</span>
            </div>
          ))}
        </div>
      )}

      {trackedClicks < stats.clicks && (
        <p className="note">Some clicks happened before daily tracking was added, so they count toward the total but are not in the chart.</p>
      )}
    </section>
  );
}