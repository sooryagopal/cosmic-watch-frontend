'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Microscope, ToggleLeft, ToggleRight, Send, MessageCircle, Lightbulb, HelpCircle,
  StickyNote, Heart, ChevronDown, ChevronUp, Sparkles, Users, TrendingUp,
  BadgeCheck, Clock, Tag,
} from 'lucide-react';
import {
  getObservations, addObservation, likeObservation, addReply,
  getStats, getCitizenMode, setCitizenMode,
  type Observation, type ObservationType, type CitizenStats,
} from '@/lib/citizen-scientist';

/* ─── Time formatting ─── */
function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

/* ─── Type config ─── */
const TYPE_CONFIG: Record<ObservationType, { label: string; emoji: string; icon: any; color: string; bg: string; border: string }> = {
  note: {
    label: 'Note',
    emoji: '📝',
    icon: StickyNote,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
  },
  question: {
    label: 'Question',
    emoji: '❓',
    icon: HelpCircle,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
  interpretation: {
    label: 'Interpretation',
    emoji: '💡',
    icon: Lightbulb,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
  },
};

/* ─── Observation Card ─── */
function ObservationCard({ obs, onLike, onReply }: {
  obs: Observation;
  onLike: (id: string) => void;
  onReply: (id: string, content: string) => void;
}) {
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [liked, setLiked] = useState(false);
  const config = TYPE_CONFIG[obs.type];

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      onLike(obs.id);
    }
  };

  const handleReply = () => {
    if (replyText.trim()) {
      onReply(obs.id, replyText.trim());
      setReplyText('');
    }
  };

  return (
    <div className={`rounded-lg border ${obs.pinned ? 'border-primary/30 bg-primary/5' : 'border-border/40 bg-card/50'} p-4 transition-colors hover:border-border/60`}>
      {/* Header */}
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0">{obs.avatar}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">{obs.author}</span>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${config.bg} ${config.border} ${config.color}`}>
              {config.emoji} {config.label}
            </span>
            {obs.asteroidName !== 'General' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted/50 text-muted-foreground border border-border/30">
                🪨 {obs.asteroidName}
              </span>
            )}
            {obs.pinned && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                📌 Pinned
              </span>
            )}
          </div>

          {/* Content */}
          <p className="text-xs text-foreground/90 leading-relaxed mt-2">{obs.content}</p>

          {/* Tags */}
          {obs.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {obs.tags.map(tag => (
                <span key={tag} className="text-[10px] text-muted-foreground bg-muted/30 rounded-md px-1.5 py-0.5">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center gap-4 mt-3">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 text-[11px] transition-colors ${liked ? 'text-pink-400' : 'text-muted-foreground hover:text-pink-400'}`}
            >
              <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-pink-400' : ''}`} />
              {obs.likes + (liked ? 1 : 0)}
            </button>
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {obs.replies.length} {obs.replies.length === 1 ? 'reply' : 'replies'}
            </button>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {timeAgo(obs.timestamp)}
            </span>
          </div>
        </div>
      </div>

      {/* Replies */}
      {showReplies && (
        <div className="mt-3 ml-8 space-y-2">
          {obs.replies.map(reply => (
            <div key={reply.id} className={`rounded-md p-2.5 ${reply.isExpert ? 'bg-emerald-500/5 border border-emerald-500/15' : 'bg-muted/20 border border-border/20'}`}>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-sm">{reply.avatar}</span>
                <span className="text-[11px] font-semibold text-foreground">{reply.author}</span>
                {reply.isExpert && (
                  <BadgeCheck className="h-3 w-3 text-emerald-400" />
                )}
                <span className="text-[10px] text-muted-foreground">{timeAgo(reply.timestamp)}</span>
              </div>
              <p className="text-[11px] text-foreground/80 leading-relaxed">{reply.content}</p>
            </div>
          ))}

          {/* Reply input */}
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleReply()}
              placeholder="Write a reply..."
              className="flex-1 rounded-md border border-border/40 bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
            />
            <button
              onClick={handleReply}
              disabled={!replyText.trim()}
              className="rounded-md bg-primary/10 border border-primary/20 px-2.5 py-1.5 text-primary hover:bg-primary/20 transition-colors disabled:opacity-30"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Stats bar ─── */
function StatsBar({ stats }: { stats: CitizenStats }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {[
        { label: 'Observations', value: stats.totalObservations, icon: Microscope, color: 'text-primary' },
        { label: 'Notes', value: stats.totalNotes, icon: StickyNote, color: 'text-blue-400' },
        { label: 'Questions', value: stats.totalQuestions, icon: HelpCircle, color: 'text-amber-400' },
        { label: 'Analyses', value: stats.totalInterpretations, icon: Lightbulb, color: 'text-violet-400' },
      ].map(s => (
        <div key={s.label} className="rounded-lg bg-muted/30 border border-border/30 p-2.5 text-center">
          <s.icon className={`h-4 w-4 mx-auto mb-1 ${s.color}`} />
          <p className="text-base font-bold text-foreground">{s.value}</p>
          <p className="text-[9px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   Main Citizen Scientist Panel
   ═══════════════════════════════════════ */
interface CitizenScientistProps {
  asteroidName?: string;     // Filter to specific asteroid, or show all
}

export function CitizenScientist({ asteroidName }: CitizenScientistProps) {
  const [enabled, setEnabled] = useState(false);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [stats, setStats] = useState<CitizenStats | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const [composerType, setComposerType] = useState<ObservationType>('note');
  const [composerText, setComposerText] = useState('');
  const [composerName, setComposerName] = useState('');
  const [composerTags, setComposerTags] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState<'all' | ObservationType>('all');

  // Load state
  useEffect(() => {
    setEnabled(getCitizenMode());
    refreshData();
  }, []);

  const refreshData = useCallback(() => {
    const all = getObservations();
    setObservations(all);
    setStats(getStats());
  }, []);

  // Toggle mode
  const toggleMode = () => {
    const next = !enabled;
    setEnabled(next);
    setCitizenMode(next);
    if (next) refreshData();
  };

  // Submit observation
  const handleSubmit = () => {
    if (!composerText.trim() || !composerName.trim()) return;
    const tags = composerTags.split(',').map(t => t.trim().replace('#', '')).filter(Boolean);
    addObservation(
      asteroidName || 'General',
      composerType,
      composerText.trim(),
      composerName.trim(),
      tags,
    );
    setComposerText('');
    setComposerTags('');
    setShowComposer(false);
    // Refresh after a short delay to pick up auto-replies
    refreshData();
    setTimeout(refreshData, 4000);
  };

  // Like
  const handleLike = (id: string) => {
    likeObservation(id);
    refreshData();
  };

  // Reply
  const handleReply = (id: string, content: string) => {
    addReply(id, content, composerName || 'Anonymous');
    refreshData();
  };

  // Filter observations
  let filtered = asteroidName
    ? observations.filter(o => o.asteroidName.toLowerCase() === asteroidName.toLowerCase() || o.asteroidId === 'general')
    : observations;
  if (filter !== 'all') {
    filtered = filtered.filter(o => o.type === filter);
  }
  // Sort: pinned first, then by time
  filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.timestamp - a.timestamp;
  });
  const displayed = showAll ? filtered : filtered.slice(0, 4);

  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      {/* Header with toggle */}
      <div className="p-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10">
              <Microscope className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Citizen Scientist Mode</h3>
              <p className="text-[11px] text-muted-foreground">Observe · Question · Interpret</p>
            </div>
          </div>

          {/* Toggle */}
          <button
            onClick={toggleMode}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold border transition-all ${
              enabled
                ? 'bg-teal-500/15 border-teal-500/30 text-teal-400'
                : 'bg-muted/30 border-border/40 text-muted-foreground hover:border-border/60'
            }`}
          >
            {enabled ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
            {enabled ? 'Active' : 'Off'}
          </button>
        </div>
      </div>

      {/* Content — only when enabled */}
      {enabled && (
        <div className="px-5 pb-5 space-y-4">
          {/* Stats */}
          {stats && <StatsBar stats={stats} />}

          {/* Top contributors */}
          {stats && stats.topContributors.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Top:</span>
              {stats.topContributors.slice(0, 3).map(c => (
                <span key={c.name} className="inline-flex items-center gap-1 text-[10px] bg-muted/30 border border-border/30 rounded-full px-2 py-0.5 text-muted-foreground">
                  {c.avatar} {c.name} <span className="font-semibold text-foreground">({c.count})</span>
                </span>
              ))}
            </div>
          )}

          {/* Compose button */}
          {!showComposer ? (
            <button
              onClick={() => setShowComposer(true)}
              className="w-full rounded-lg border border-dashed border-teal-500/30 bg-teal-500/5 p-3 text-xs text-teal-400 font-medium hover:bg-teal-500/10 hover:border-teal-500/40 transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              Share an Observation
            </button>
          ) : (
            <div className="rounded-lg border border-teal-500/30 bg-teal-500/5 p-4 space-y-3">
              {/* Type selector */}
              <div className="flex gap-2">
                {(['note', 'question', 'interpretation'] as ObservationType[]).map(type => {
                  const c = TYPE_CONFIG[type];
                  return (
                    <button
                      key={type}
                      onClick={() => setComposerType(type)}
                      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium border transition-colors ${
                        composerType === type
                          ? `${c.bg} ${c.border} ${c.color}`
                          : 'bg-muted/20 border-border/30 text-muted-foreground hover:border-border/50'
                      }`}
                    >
                      {c.emoji} {c.label}
                    </button>
                  );
                })}
              </div>

              {/* Name */}
              <input
                type="text"
                value={composerName}
                onChange={e => setComposerName(e.target.value)}
                placeholder="Your name or handle"
                className="w-full rounded-md border border-border/40 bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
              />

              {/* Content */}
              <textarea
                value={composerText}
                onChange={e => setComposerText(e.target.value)}
                placeholder={
                  composerType === 'note' ? 'Share something you noticed...' :
                  composerType === 'question' ? 'What would you like to know?' :
                  'Share your analysis or interpretation...'
                }
                rows={3}
                className="w-full rounded-md border border-border/40 bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 resize-none"
              />

              {/* Tags */}
              <input
                type="text"
                value={composerTags}
                onChange={e => setComposerTags(e.target.value)}
                placeholder="Tags (comma-separated): orbital, velocity, ..."
                className="w-full rounded-md border border-border/40 bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
              />

              {/* Actions */}
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowComposer(false)}
                  className="rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!composerText.trim() || !composerName.trim()}
                  className="rounded-md bg-teal-500/15 border border-teal-500/30 px-4 py-1.5 text-xs font-medium text-teal-400 hover:bg-teal-500/25 transition-colors disabled:opacity-30 flex items-center gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit
                </button>
              </div>
            </div>
          )}

          {/* Filter tabs */}
          <div className="flex gap-1.5 border-b border-border/30 pb-2">
            {[
              { key: 'all', label: 'All', icon: Users },
              { key: 'note', label: 'Notes', icon: StickyNote },
              { key: 'question', label: 'Questions', icon: HelpCircle },
              { key: 'interpretation', label: 'Analyses', icon: Lightbulb },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  filter === tab.key
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <tab.icon className="h-3 w-3" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Public Observations header */}
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-teal-400" />
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Public Observations
            </span>
            <span className="text-[10px] text-muted-foreground">· {filtered.length} total</span>
          </div>

          {/* Observation feed */}
          <div className="space-y-3">
            {displayed.length > 0 ? (
              displayed.map(obs => (
                <ObservationCard
                  key={obs.id}
                  obs={obs}
                  onLike={handleLike}
                  onReply={handleReply}
                />
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-border/40 p-6 text-center">
                <Microscope className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No observations yet. Be the first citizen scientist!</p>
              </div>
            )}
          </div>

          {/* Show more/less */}
          {filtered.length > 4 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-border/30 bg-muted/20 py-2 text-xs text-muted-foreground hover:text-foreground hover:border-border/50 transition-colors"
            >
              {showAll ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {showAll ? 'Show less' : `Show all ${filtered.length} observations`}
            </button>
          )}

          {/* Philosophy */}
          <div className="rounded-lg bg-muted/30 border border-border/30 p-3">
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">🔬 Citizen Science: </span>
              Real discoveries happen when curious minds meet real data. Your observations, 
              questions, and interpretations contribute to humanity's understanding of our cosmic neighborhood.
            </p>
          </div>
        </div>
      )}

      {/* Collapsed state — teaser */}
      {!enabled && (
        <div className="px-5 pb-5">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Enable Citizen Scientist Mode to add notes, ask questions, and share your interpretations 
            alongside real asteroid data. Your observations join a public feed of community science.
          </p>
        </div>
      )}
    </div>
  );
}
