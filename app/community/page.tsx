'use client';

import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { CommunityChatRoom } from '@/components/community-chat-room';
import { Users, MessageSquare, ThumbsUp, Clock, Search, Plus, TrendingUp, Pin } from 'lucide-react';

interface Post {
  id: string;
  author: string;
  initials: string;
  avatarColor: string;
  role: string;
  title: string;
  content: string;
  timestamp: string;
  likes: number;
  replies: number;
  tags: string[];
  pinned?: boolean;
}

const posts: Post[] = [
  {
    id: '1', author: 'Dr. Sarah Chen', initials: 'SC', avatarColor: 'from-blue-500 to-indigo-600',
    role: 'Astrophysicist', title: 'Apophis 2026 Flyby — Updated Risk Assessment',
    content: 'New JPL data confirms Apophis will pass within 0.031 AU on Feb 20. I\'ve run Monte Carlo simulations with the latest radar astrometry. The keyhole passage probability remains effectively zero, but the close approach will provide an unprecedented opportunity for radar imaging.',
    timestamp: '3 hours ago', likes: 42, replies: 18, tags: ['Apophis', 'Risk Analysis'], pinned: true,
  },
  {
    id: '2', author: 'Mike Rodriguez', initials: 'MR', avatarColor: 'from-orange-500 to-red-600',
    role: 'Planetary Defense', title: '2025 PH2 — Should We Be Concerned?',
    content: 'Newly classified PHA with a 320m diameter. The observation arc is still short so the uncertainty region is large. More observations from Goldstone in the coming weeks will narrow this down. Flagging for the community.',
    timestamp: '8 hours ago', likes: 28, replies: 12, tags: ['2025 PH2', 'New Discovery'],
  },
  {
    id: '3', author: 'Emma Kowalski', initials: 'EK', avatarColor: 'from-purple-500 to-pink-600',
    role: 'Data Scientist', title: 'Machine Learning Model for NEO Classification',
    content: 'I\'ve trained a gradient boosted model on CNEOS data that classifies newly discovered objects into risk categories with 94% accuracy. Would love feedback from the community before I publish the paper. The model uses orbital elements, absolute magnitude, and MOID as features.',
    timestamp: '1 day ago', likes: 56, replies: 23, tags: ['Machine Learning', 'Classification'],
  },
  {
    id: '4', author: 'James Park', initials: 'JP', avatarColor: 'from-emerald-500 to-teal-600',
    role: 'Amateur Astronomer', title: 'Backyard Observation of 2024 NX7',
    content: 'Managed to capture 2024 NX7 with my 12" Dobsonian last night from a Bortle 4 site. Magnitude ~16.2, moving at about 0.5 "/min. Uploaded astrometry to MPC. Attaching a 30-frame stack.',
    timestamp: '2 days ago', likes: 34, replies: 9, tags: ['2024 NX7', 'Observation'],
  },
  {
    id: '5', author: 'Dr. Anil Kapoor', initials: 'AK', avatarColor: 'from-amber-500 to-orange-600',
    role: 'Impact Modeler', title: 'Impact Simulation: What If Apophis Hit?',
    content: 'Ran a hypothetical impact simulation of a 370m body at 30.7 km/s impact velocity. The energy release would be ~1,200 MT TNT equivalent — roughly 24× the Tsar Bomba. Tsunami modeling for a Pacific Ocean impact shows 10m+ waves reaching coastlines 5,000 km away.',
    timestamp: '3 days ago', likes: 71, replies: 31, tags: ['Apophis', 'Impact Simulation'],
  },
];

export default function CommunityPage() {
  const [search, setSearch] = useState('');

  const filtered = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.author.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              Community
            </h1>
            <p className="text-muted-foreground mt-1">Discussions, findings, and collaboration from the Cosmic Watch network</p>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="h-4 w-4 mr-2" />New Discussion
          </Button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Members', value: '1,247', icon: Users, iconColor: 'text-blue-600 dark:text-blue-400', iconBg: 'bg-blue-100 dark:bg-blue-500/15' },
            { label: 'Discussions', value: '384', icon: MessageSquare, iconColor: 'text-purple-600 dark:text-purple-400', iconBg: 'bg-purple-100 dark:bg-purple-500/15' },
            { label: 'This Week', value: '23', icon: TrendingUp, iconColor: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-100 dark:bg-emerald-500/15' },
            { label: 'Pinned', value: '1', icon: Pin, iconColor: 'text-amber-600 dark:text-amber-400', iconBg: 'bg-amber-100 dark:bg-amber-500/15' },
          ].map((s) => (
            <Card key={s.label} className="rounded-xl border-border/50 hover:border-primary/20 transition-all">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${s.iconBg}`}><s.icon className={`h-4 w-4 ${s.iconColor}`} /></div>
                <div><p className="text-muted-foreground text-xs">{s.label}</p><p className="text-foreground font-bold">{s.value}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Real-Time Chat Room */}
        <div className="py-8 border-y border-border my-8">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2 mb-1">
              <MessageSquare className="h-6 w-6 text-primary" />
              Live Chat Room
            </h2>
            <p className="text-muted-foreground">Real-time discussions with the Cosmic Watch community (WebSocket powered)</p>
          </div>
          <CommunityChatRoom 
            roomId="cosmic-watch-global" 
            username={`Explorer-${Math.floor(Math.random() * 1000)}`}
          />
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search discussions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-11" />
        </div>

        {/* Post Feed */}
        <div className="space-y-4">
          {filtered.map((post) => (
            <Card key={post.id} className={`rounded-xl border-border/50 hover:border-primary/20 transition-all ${post.pinned ? 'border-l-2 border-l-amber-500' : ''}`}>
              <CardContent className="p-6 space-y-4">
                {/* Author */}
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={`bg-gradient-to-br ${post.avatarColor} text-white text-sm font-bold`}>{post.initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-foreground font-medium text-sm">{post.author}</p>
                    <p className="text-muted-foreground/70 text-xs">{post.role}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    {post.pinned && <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30 text-xs">Pinned</Badge>}
                    <span className="flex items-center gap-1 text-xs text-muted-foreground/70"><Clock className="h-3 w-3" />{post.timestamp}</span>
                  </div>
                </div>

                {/* Content */}
                <div>
                  <h3 className="text-foreground text-lg font-semibold mb-2">{post.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{post.content}</p>
                </div>

                {/* Tags */}
                <div className="flex items-center gap-2 flex-wrap">
                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-6 pt-2 border-t border-border">
                  <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <ThumbsUp className="h-4 w-4" />{post.likes}
                  </button>
                  <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <MessageSquare className="h-4 w-4" />{post.replies} replies
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">No discussions found.</div>
          )}
        </div>
      </div>
    </PageShell>
  );
}