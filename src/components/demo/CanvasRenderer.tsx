"use client";

import React, { useMemo, useState } from "react";

// ─── TYPES ──────────────────────────────────────────────────────────

interface CanvasRendererProps {
  canvasType: string;
  data: any; // parsed JSON data for the canvas
  rawContent?: string; // fallback raw content
  fileName?: string;
}

// ─── HELPERS ────────────────────────────────────────────────────────

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toLocaleString();
}

function formatDuration(iso: string): string {
  const match = iso?.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return iso || "";
  const h = match[1] ? `${match[1]}:` : "";
  const m = match[2] || "0";
  const s = (match[3] || "0").padStart(2, "0");
  return `${h}${m}:${s}`;
}

function timeAgo(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / 86400000);
    if (days > 365) return `${Math.floor(days / 365)}y ago`;
    if (days > 30) return `${Math.floor(days / 30)}mo ago`;
    if (days > 0) return `${days}d ago`;
    return "today";
  } catch {
    return dateStr;
  }
}

// ─── YOUTUBE VIDEO CARD ─────────────────────────────────────────────

function YouTubeVideoCard({ video }: { video: any }) {
  const videoUrl = video.url || (video.videoId ? `https://www.youtube.com/watch?v=${video.videoId}` : null);
  
  const cardContent = (
    <div className={`flex gap-3 p-3 rounded-xl bg-[#111] border border-[#1a1a1a] hover:border-[#333] transition-colors group ${videoUrl ? 'cursor-pointer' : ''}`}>
      {/* Thumbnail */}
      <div className="relative shrink-0 w-[140px] h-[79px] rounded-lg overflow-hidden bg-[#1a1a1a]">
        {video.thumbnailUrl ? (
          <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#444]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          </div>
        )}
        <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
          {video.durationFormatted || formatDuration(video.duration)}
        </div>
      </div>
      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-[13px] font-semibold text-white truncate group-hover:text-blue-400 transition-colors">{video.title}</h4>
        <p className="text-[11px] text-[#888] mt-0.5">{video.channelTitle} • {timeAgo(video.publishedAt)}</p>
        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#666]">
          <span className="flex items-center gap-1">👁 {formatNumber(video.viewCount)}</span>
          <span className="flex items-center gap-1">👍 {formatNumber(video.likeCount)}</span>
          <span className="flex items-center gap-1">💬 {video.commentCount}</span>
        </div>
      </div>
      {/* External link indicator */}
      {videoUrl && (
        <div className="shrink-0 self-center text-[#444] group-hover:text-red-400 transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </div>
      )}
    </div>
  );

  if (videoUrl) {
    return (
      <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="block no-underline">
        {cardContent}
      </a>
    );
  }

  return cardContent;
}

// ─── YOUTUBE LIBRARY ────────────────────────────────────────────────

function YouTubeLibraryCanvas({ data }: { data: any }) {
  const [sortBy, setSortBy] = useState<"views" | "date">("views");
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(() => {
    const vids = [...(data.videos || [])];
    if (sortBy === "views") vids.sort((a: any, b: any) => b.viewCount - a.viewCount);
    else vids.sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return vids;
  }, [data.videos, sortBy]);

  const visible = showAll ? sorted : sorted.slice(0, 8);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500/10 to-transparent border border-red-500/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">📺</span>
          <h3 className="text-[15px] font-bold text-white">{data.brandName} YouTube</h3>
          <span className="text-[12px] text-[#888] ml-auto">{data.totalVideos} videos</span>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-3">
          <div className="text-center">
            <div className="text-[18px] font-bold text-white">{formatNumber(data.totalViews)}</div>
            <div className="text-[10px] text-[#888] uppercase tracking-wider">Total Views</div>
          </div>
          <div className="text-center">
            <div className="text-[18px] font-bold text-white">{formatNumber(data.avgViews)}</div>
            <div className="text-[10px] text-[#888] uppercase tracking-wider">Avg Views</div>
          </div>
          <div className="text-center">
            <div className="text-[13px] font-semibold text-yellow-400 truncate">{data.topVideo?.title?.split(" ").slice(0, 4).join(" ")}...</div>
            <div className="text-[10px] text-[#888] uppercase tracking-wider">Top Video</div>
          </div>
        </div>
      </div>

      {/* Sort controls */}
      <div className="flex gap-2">
        <button onClick={() => setSortBy("views")} className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${sortBy === "views" ? "bg-white text-black" : "bg-[#1a1a1a] text-[#888] hover:text-white"}`}>By Views</button>
        <button onClick={() => setSortBy("date")} className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${sortBy === "date" ? "bg-white text-black" : "bg-[#1a1a1a] text-[#888] hover:text-white"}`}>By Date</button>
      </div>

      {/* Video list */}
      <div className="space-y-2">
        {visible.map((video: any, i: number) => (
          <YouTubeVideoCard key={video.videoId || i} video={video} />
        ))}
      </div>

      {sorted.length > 8 && !showAll && (
        <button onClick={() => setShowAll(true)} className="w-full py-2 text-[12px] text-[#888] hover:text-white bg-[#111] rounded-lg border border-[#1a1a1a] hover:border-[#333] transition-colors">
          Show all {sorted.length} videos
        </button>
      )}
    </div>
  );
}

// ─── TWEET CARD ─────────────────────────────────────────────────────

function TweetCardComponent({ tweet }: { tweet: any }) {
  return (
    <div className="p-4 rounded-xl bg-[#111] border border-[#1a1a1a] hover:border-[#333] transition-colors">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-[#1d9bf0]/20 flex items-center justify-center text-[14px]">🐦</div>
        <div>
          <span className="text-[13px] font-semibold text-white">{tweet.authorName || tweet.authorUsername}</span>
          <span className="text-[11px] text-[#888] ml-2">@{tweet.authorUsername}</span>
        </div>
        <span className="text-[10px] text-[#555] ml-auto">{timeAgo(tweet.createdAt)}</span>
      </div>
      {/* Text */}
      <p className="text-[13px] text-[#d0d0d0] leading-relaxed mb-3 whitespace-pre-wrap">{tweet.text}</p>
      {/* Media */}
      {tweet.mediaUrls?.length > 0 && (
        <div className="mb-3 rounded-lg overflow-hidden border border-[#222] bg-[#0a0a0a]">
          <div className="w-full h-32 flex items-center justify-center text-[#444] text-[11px]">
            📷 Media attached
          </div>
        </div>
      )}
      {/* Engagement */}
      <div className="flex items-center gap-4 text-[11px] text-[#666]">
        <span className="flex items-center gap-1 hover:text-red-400 transition-colors">♥ {tweet.likeCount}</span>
        <span className="flex items-center gap-1 hover:text-green-400 transition-colors">🔁 {tweet.retweetCount}</span>
        <span className="flex items-center gap-1 hover:text-blue-400 transition-colors">💬 {tweet.replyCount}</span>
        {tweet.quoteCount > 0 && <span className="flex items-center gap-1">📝 {tweet.quoteCount}</span>}
      </div>
    </div>
  );
}

// ─── TWEET FEED ─────────────────────────────────────────────────────

function TweetFeedCanvas({ data }: { data: any }) {
  const [showAll, setShowAll] = useState(false);
  const tweets = data.tweets || [];
  const visible = showAll ? tweets : tweets.slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1d9bf0]/10 to-transparent border border-[#1d9bf0]/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">🐦</span>
          <h3 className="text-[15px] font-bold text-white">@{data.handle}</h3>
          <span className="text-[12px] text-[#888] ml-auto">{data.totalTweets} tweets</span>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-3">
          <div className="text-center">
            <div className="text-[18px] font-bold text-white">{data.avgEngagement}</div>
            <div className="text-[10px] text-[#888] uppercase tracking-wider">Avg Engagement</div>
          </div>
          <div className="text-center">
            <div className="text-[18px] font-bold text-white">{data.totalEngagement}</div>
            <div className="text-[10px] text-[#888] uppercase tracking-wider">Total</div>
          </div>
          <div className="text-center">
            <div className="text-[13px] font-semibold text-blue-400">{data.mostLiked?.likes || 0} ♥</div>
            <div className="text-[10px] text-[#888] uppercase tracking-wider">Most Liked</div>
          </div>
        </div>
        {data.dateRange && (
          <p className="text-[10px] text-[#555] mt-2 text-center">
            {data.dateRange.oldest} → {data.dateRange.newest}
          </p>
        )}
      </div>

      {/* Tweets */}
      <div className="space-y-2">
        {visible.map((tweet: any, i: number) => (
          <TweetCardComponent key={tweet.tweetId || i} tweet={tweet} />
        ))}
      </div>

      {tweets.length > 6 && !showAll && (
        <button onClick={() => setShowAll(true)} className="w-full py-2 text-[12px] text-[#888] hover:text-white bg-[#111] rounded-lg border border-[#1a1a1a] hover:border-[#333] transition-colors">
          Show all {tweets.length} tweets
        </button>
      )}
    </div>
  );
}

// ─── ENGAGEMENT DASHBOARD ───────────────────────────────────────────

function EngagementDashboardCanvas({ data }: { data: any }) {
  const brands = data.brands || [];
  const maxEng = Math.max(...brands.map((b: any) => b.avgEngagement), 1);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500/10 to-transparent border border-purple-500/20 rounded-xl p-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">📊</span>
          <h3 className="text-[15px] font-bold text-white">Social Engagement Comparison</h3>
        </div>
      </div>

      {/* Bar chart */}
      <div className="space-y-3 px-1">
        {brands.map((brand: any) => (
          <div key={brand.name} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-white">{brand.name}</span>
              <span className="text-[12px] font-mono text-[#888]">{brand.avgEngagement.toFixed(2)}</span>
            </div>
            <div className="w-full h-6 bg-[#111] rounded-full overflow-hidden border border-[#1a1a1a]">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${Math.max((brand.avgEngagement / maxEng) * 100, 2)}%`,
                  backgroundColor: brand.color,
                }}
              />
            </div>
            <div className="flex items-center gap-3 text-[10px] text-[#666]">
              <span>{brand.tweetCount} tweets</span>
              <span>♥ {brand.avgLikes?.toFixed(1)}/tweet</span>
              <span>🔁 {brand.avgRetweets?.toFixed(1)}/tweet</span>
            </div>
          </div>
        ))}
      </div>

      {/* Insights */}
      {data.insights && data.insights.length > 0 && (
        <div className="space-y-2 mt-4">
          <h4 className="text-[12px] font-semibold text-[#888] uppercase tracking-wider">Key Insights</h4>
          {data.insights.map((insight: string, i: number) => (
            <div key={i} className="flex gap-2 p-3 bg-[#111] rounded-lg border border-[#1a1a1a]">
              <span className="text-yellow-400 shrink-0 mt-0.5">⚡</span>
              <p className="text-[12px] text-[#d0d0d0] leading-relaxed">{insight}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SCENE TIMELINE ─────────────────────────────────────────────────

function SceneTimelineCanvas({ data }: { data: any }) {
  const [expandedScene, setExpandedScene] = useState<number | null>(null);
  const scenes = data.scenes || [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-500/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">🎬</span>
          <h3 className="text-[15px] font-bold text-white">{data.videoTitle}</h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#888] mt-1">
          {data.views > 0 && <span>👁 {formatNumber(data.views)} views</span>}
          {data.durationFormatted && <span>⏱ {data.durationFormatted}</span>}
          <span>🎞 {data.totalScenes} scenes</span>
        </div>
        {data.emotionalArc?.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <span className="text-[10px] text-[#666]">Arc:</span>
            {data.emotionalArc.map((emotion: string, i: number) => (
              <React.Fragment key={i}>
                <span className="text-[10px] px-2 py-0.5 bg-[#1a1a1a] rounded-full text-[#d0d0d0] font-medium">{emotion}</span>
                {i < data.emotionalArc.length - 1 && <span className="text-[#444]">→</span>}
              </React.Fragment>
            ))}
          </div>
        )}
        {data.thumbnailUrl && (
          <div className="mt-3 rounded-lg overflow-hidden border border-[#222]">
            <img src={data.thumbnailUrl} alt={data.videoTitle} className="w-full h-auto" />
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="relative pl-6">
        {/* Vertical line */}
        <div className="absolute left-[11px] top-0 bottom-0 w-px bg-[#222]" />

        {scenes.map((scene: any, i: number) => {
          const isExpanded = expandedScene === i;
          return (
            <div key={i} className="relative mb-3 last:mb-0">
              {/* Dot */}
              <div className="absolute left-[-17px] top-3 w-[10px] h-[10px] rounded-full bg-blue-500/50 border-2 border-blue-400" />
              
              {/* Card */}
              <button
                onClick={() => setExpandedScene(isExpanded ? null : i)}
                className="w-full text-left p-3 rounded-xl bg-[#111] border border-[#1a1a1a] hover:border-[#333] transition-all"
              >
                <div className="flex items-center gap-2 mb-1">
                  {scene.timeRange && (
                    <span className="text-[10px] font-mono text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full shrink-0">
                      {scene.timeRange}
                    </span>
                  )}
                  <span className="text-[12px] font-semibold text-white truncate">{scene.title}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" className={`ml-auto shrink-0 transition-transform ${isExpanded ? "rotate-90" : ""}`}>
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
                
                {scene.emotion && (
                  <span className="inline-block text-[10px] px-2 py-0.5 bg-purple-500/10 text-purple-300 rounded-full mt-1">
                    🎭 {scene.emotion}
                  </span>
                )}

                {isExpanded && (
                  <div className="mt-3 space-y-2 text-[12px] text-[#d0d0d0] leading-relaxed border-t border-[#1a1a1a] pt-3">
                    {scene.visual && (
                      <div><span className="text-[10px] text-[#666] uppercase tracking-wider block mb-0.5">Visual</span>{scene.visual}</div>
                    )}
                    {scene.transcript && (
                      <div><span className="text-[10px] text-[#666] uppercase tracking-wider block mb-0.5">Transcript</span><em className="text-[#999]">"{scene.transcript}"</em></div>
                    )}
                    {scene.audio && (
                      <div><span className="text-[10px] text-[#666] uppercase tracking-wider block mb-0.5">Audio</span>{scene.audio}</div>
                    )}
                    {scene.atmosphere && (
                      <div><span className="text-[10px] text-[#666] uppercase tracking-wider block mb-0.5">Atmosphere</span>{scene.atmosphere}</div>
                    )}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── REPORT CANVAS (Magazine-style MD) ──────────────────────────────

function ReportCanvas({ content }: { content: string }) {
  // Parse markdown manually for a magazine-style look
  const sections = content.split(/^## /gm).filter(Boolean);

  return (
    <div className="space-y-6">
      {sections.map((section, i) => {
        const lines = section.split("\n");
        const title = i === 0 ? null : lines[0]?.trim();
        const body = (i === 0 ? lines : lines.slice(1)).join("\n").trim();

        // Check if this section starts with a heading (# title)
        if (i === 0) {
          const h1Match = body.match(/^# ([^\n]+)/);
          const rest = h1Match ? body.replace(/^# [^\n]+\n?/, "") : body;
          return (
            <div key={i}>
              {h1Match && (
                <h1 className="text-[22px] font-bold text-white mb-4 pb-3 border-b border-[#222]">{h1Match[1]}</h1>
              )}
              <ReportBody content={rest} />
            </div>
          );
        }

        return (
          <div key={i} className="pt-4 border-t border-[#1a1a1a]">
            {title && <h2 className="text-[17px] font-bold text-white mb-3">{title}</h2>}
            <ReportBody content={body} />
          </div>
        );
      })}
    </div>
  );
}

function ReportBody({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // H3
    if (line.startsWith("### ")) {
      elements.push(<h3 key={i} className="text-[15px] font-semibold text-white mt-4 mb-2">{line.replace("### ", "")}</h3>);
      i++; continue;
    }

    // Table
    if (line.includes("|") && lines[i + 1]?.includes("---")) {
      const headerCells = line.split("|").filter(Boolean).map(c => c.trim());
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|")) {
        rows.push(lines[i].split("|").filter(Boolean).map(c => c.trim()));
        i++;
      }
      elements.push(
        <div key={`table-${i}`} className="my-4 overflow-x-auto rounded-lg border border-[#1a1a1a]">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="bg-[#111]">
                {headerCells.map((cell, ci) => (
                  <th key={ci} className="px-3 py-2 text-left text-[#888] font-semibold uppercase text-[10px] tracking-wider border-b border-[#1a1a1a]">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-b border-[#0a0a0a] hover:bg-[#111]/50">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-[#d0d0d0]">
                      {cell.includes("**") ? <span dangerouslySetInnerHTML={{ __html: cell.replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>') }} /> : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote / insight
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].replace(/^> /, ""));
        i++;
      }
      elements.push(
        <div key={`quote-${i}`} className="my-3 pl-4 border-l-2 border-purple-500/50 py-2">
          <p className="text-[13px] text-[#d0d0d0] leading-relaxed italic"
            dangerouslySetInnerHTML={{ __html: quoteLines.join(" ").replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white not-italic font-semibold">$1</strong>') }}
          />
        </div>
      );
      continue;
    }

    // Bullet list
    if (line.match(/^[-*] /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        items.push(lines[i].replace(/^[-*] /, ""));
        i++;
      }
      elements.push(
        <ul key={`list-${i}`} className="space-y-1.5 my-2">
          {items.map((item, ii) => (
            <li key={ii} className="flex gap-2 text-[12px] text-[#d0d0d0] leading-relaxed">
              <span className="text-[#444] shrink-0 mt-1">•</span>
              <span dangerouslySetInnerHTML={{ __html: item.replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>').replace(/\*([^*]+)\*/g, '<em class="text-[#999]">$1</em>') }} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (line.match(/^\d+\. /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        items.push(lines[i].replace(/^\d+\. /, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="space-y-1.5 my-2">
          {items.map((item, ii) => (
            <li key={ii} className="flex gap-2 text-[12px] text-[#d0d0d0] leading-relaxed">
              <span className="text-[#555] shrink-0 font-mono text-[11px] mt-0.5">{ii + 1}.</span>
              <span dangerouslySetInnerHTML={{ __html: item.replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>') }} />
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Horizontal rule
    if (line.match(/^---+$/)) {
      elements.push(<hr key={i} className="my-4 border-0 h-px bg-[#222]" />);
      i++; continue;
    }

    // Metric callout (lines with big numbers)
    // Empty line
    if (!line.trim()) { i++; continue; }

    // Regular paragraph
    elements.push(
      <p key={i} className="text-[13px] text-[#d0d0d0] leading-relaxed mb-2"
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>').replace(/\*([^*]+)\*/g, '<em class="text-[#999]">$1</em>') }}
      />
    );
    i++;
  }

  return <>{elements}</>;
}

// ─── CANVAS RENDERER (Router) ───────────────────────────────────────

export default function CanvasRenderer({ canvasType, data, rawContent, fileName }: CanvasRendererProps) {
  // Parse data if it's a string
  const parsed = useMemo(() => {
    if (typeof data === "object" && data !== null) return data;
    if (typeof data === "string") {
      try { return JSON.parse(data); } catch { return null; }
    }
    return null;
  }, [data]);

  switch (canvasType) {
    case "youtube-library":
      return parsed ? <YouTubeLibraryCanvas data={parsed} /> : <FallbackRaw content={rawContent || JSON.stringify(data)} />;

    case "youtube-video-card":
      return parsed ? <YouTubeVideoCard video={parsed} /> : <FallbackRaw content={rawContent || JSON.stringify(data)} />;

    case "tweet-feed":
      return parsed ? <TweetFeedCanvas data={parsed} /> : <FallbackRaw content={rawContent || JSON.stringify(data)} />;

    case "tweet-card":
      return parsed ? <TweetCardComponent tweet={parsed} /> : <FallbackRaw content={rawContent || JSON.stringify(data)} />;

    case "engagement-dashboard":
      return parsed ? <EngagementDashboardCanvas data={parsed} /> : <FallbackRaw content={rawContent || JSON.stringify(data)} />;

    case "scene-timeline":
      return parsed ? <SceneTimelineCanvas data={parsed} /> : <FallbackRaw content={rawContent || JSON.stringify(data)} />;

    case "report":
      return <ReportCanvas content={rawContent || (typeof data === "string" ? data : JSON.stringify(data, null, 2))} />;

    default:
      return <FallbackRaw content={rawContent || (typeof data === "string" ? data : JSON.stringify(data, null, 2))} />;
  }
}

function FallbackRaw({ content }: { content: string }) {
  return (
    <pre className="text-[12px] text-[#d0d0d0] font-mono bg-[#050505] border border-[#1a1a1a] rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">
      {content}
    </pre>
  );
}
