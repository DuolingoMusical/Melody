"use client";

import { Suspense, useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import { authAPI } from '../../lib/api';
import {
    useCurrentWeekRanking,
    useCommunities,
    useUserCommunities,
    useJoinCommunity,
    useCommunityPosts,
} from '../../hooks/useCommunity';

import { LeaderboardTable } from '../../src/features/comunidad/LeaderboardTable';
import type { LeaderboardEntry } from '../../src/features/comunidad/LeaderboardRow';
import CommunityFeed from '../../src/features/comunidad/CommunityFeed';
import CommunityList from '../../src/features/comunidad/CommunityList';
import Cookies from 'js-cookie';

type TabId = 'ranking' | 'comunidades' | 'feed';

const VALID_TABS: TabId[] = ['ranking', 'comunidades', 'feed'];

const TAB_LABELS: Record<TabId, string> = {
    ranking: 'Ranking',
    comunidades: 'Comunidades',
    feed: 'Feed',
};

export default function ComunidadPage() {
    return (
        <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Cargando...</div>}>
            <ComunidadContent />
        </Suspense>
    );
}

function ComunidadContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tabParam = searchParams.get('tab') as TabId;
    const initialTab: TabId = VALID_TABS.includes(tabParam) ? tabParam : 'ranking';

    const [activeTab, setActiveTab] = useState<TabId>(initialTab);

    useEffect(() => {
        const tab = searchParams.get('tab') as TabId;
        if (tab && VALID_TABS.includes(tab)) {
            setActiveTab(tab);
        }
    }, [searchParams]);

    // User details (Auth)
    const { user, setUser } = useAuthStore();

    useEffect(() => {
        const token = Cookies.get('access_token');
        if (!token) {
            router.push('/login');
            return;
        }
        if (!user) {
            authAPI.me()
                .then(r => r.data)
                .then(d => setUser(d))
                .catch(() => router.push('/login'));
        }
    }, [router, user, setUser]);

    const currentUserId = user?.id ?? 0;

    // Selected Community for Feed / Ranking
    const [selectedCommunityId, setSelectedCommunityId] = useState<number | null>(null);
    const [rankingScope, setRankingScope] = useState<'global' | 'community'>('global');

    // React Query Hooks
    const { data: rawRankingEntries = [], isLoading: rankingLoading } = useCurrentWeekRanking(rankingScope, selectedCommunityId);
    const { data: communities = [], isLoading: communitiesLoading } = useCommunities();
    const { data: memberships = [], isLoading: membershipsLoading } = useUserCommunities(currentUserId);
    const { data: feedEntries = [], isLoading: feedLoading } = useCommunityPosts(selectedCommunityId);
    
    const joinCommunityMutation = useJoinCommunity();

    // Map ranking entries to format needed by table
    const rankingEntries: LeaderboardEntry[] = useMemo(() => {
        return rawRankingEntries.map((r: Record<string, any>, idx: number) => ({
            id: r.id ?? idx,
            user_id: r.user_id ?? 0,
            user_name: r.user_name ?? r.name ?? `Usuario #${r.user_id ?? idx}`,
            avatar_initial: r.avatar_initial ?? r.user_name?.[0] ?? r.name?.[0] ?? 'U',
            level: r.level ?? 1,
            xp: r.xp ?? 0,
            streak: r.streak ?? 0,
            instrument: r.instrument ?? null,
            lessons_completed: r.lessons_completed ?? 0,
            is_current_user: r.is_current_user ?? false,
            week_start: r.week_start ?? new Date().toISOString().split('T')[0],
            position: r.position ?? idx + 1,
        }));
    }, [rawRankingEntries]);

    // Auto-seleccionar la primera comunidad para Feed y Ranking por Comunidad
    useEffect(() => {
        if (!selectedCommunityId && memberships.length > 0) {
            setSelectedCommunityId(memberships[0].community_id);
        }
    }, [memberships, selectedCommunityId]);

    // Handler para unirse a una comunidad
    const handleJoinCommunity = (communityId: number) => {
        joinCommunityMutation.mutate(communityId);
    };

    return (
        <div className="flex-col gap-6 max-w-[1200px] mx-auto p-4 md:p-6 lg:p-8">
            <div className="centered-header mb-2">
                <h1 className="display-h1 gradient-text">Comunidad</h1>
                <p className="text-secondary hero-lead-lg">
                    Compite, gana insignias, únete a comunidades y sigue tu progreso musical.
                </p>
            </div>

            {/* Tabs de navegación */}
            <nav className="tabs-nav" role="tablist" aria-label="Secciones de la comunidad">
                {VALID_TABS.map((tab) => (
                    <button
                        key={tab}
                        id={`tab-${tab}`}
                        role="tab"
                        aria-selected={activeTab === tab}
                        aria-controls={`panel-${tab}`}
                        className={`tab-btn ${activeTab === tab ? 'tab-btn--active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                        type="button"
                    >
                        {TAB_LABELS[tab]}
                    </button>
                ))}
            </nav>

            {/* Contenido de tabs */}
            <div className="tab-content">
                {activeTab === 'ranking' && (
                    <div
                        id="panel-ranking"
                        role="tabpanel"
                        aria-labelledby="tab-ranking"
                        className="fade-in"
                    >
                        <div className="flex gap-4 mb-4 items-center">
                            <div className="segmented-control">
                                <button
                                    className={rankingScope === 'global' ? 'active' : ''}
                                    onClick={() => { setRankingScope('global'); setSelectedCommunityId(null); }}
                                >
                                    Global
                                </button>
                                <button
                                    className={rankingScope === 'community' ? 'active' : ''}
                                    onClick={() => setRankingScope('community')}
                                >
                                    Por Comunidad
                                </button>
                            </div>

                            {rankingScope === 'community' && (
                                <div className="pill-group">
                                    {memberships.length === 0 ? (
                                        <span className="text-muted text-sm">No perteneces a ninguna comunidad aún.</span>
                                    ) : (
                                        memberships.map((m: Record<string, any>) => (
                                            <button
                                                key={m.community_id}
                                                className={`pill ${selectedCommunityId === m.community_id ? 'active' : ''}`}
                                                onClick={() => setSelectedCommunityId(m.community_id)}
                                            >
                                                {m.name || `Comunidad #${m.community_id}`}
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {rankingScope === 'community' && !selectedCommunityId ? (
                            <div className="card">
                                <p className="text-muted text-sm text-center">Selecciona una comunidad para ver su ranking.</p>
                            </div>
                        ) : (
                            <LeaderboardTable
                                entries={rankingEntries}
                                currentUserId={currentUserId}
                                isLoading={rankingLoading}
                            />
                        )}
                    </div>
                )}

                {activeTab === 'comunidades' && (
                    <div
                        id="panel-comunidades"
                        role="tabpanel"
                        aria-labelledby="tab-comunidades"
                        className="fade-in"
                    >
                        <CommunityList
                            communities={communities}
                            memberships={memberships}
                            onJoin={handleJoinCommunity}
                            loading={communitiesLoading || membershipsLoading}
                        />
                    </div>
                )}

                {activeTab === 'feed' && (
                    <div
                        id="panel-feed"
                        role="tabpanel"
                        aria-labelledby="tab-feed"
                        className="fade-in"
                    >
                        <div className="mb-4">
                            <h3 className="section-title mb-3" style={{ fontSize: "1.1rem" }}>Tus Comunidades</h3>
                            <div className="pill-group">
                                {memberships.length === 0 ? (
                                    <span className="text-muted text-sm">No perteneces a ninguna comunidad aún. Únete a una en la pestaña "Comunidades".</span>
                                ) : (
                                    memberships.map((m: Record<string, any>) => (
                                        <button
                                            key={m.community_id}
                                            className={`pill ${selectedCommunityId === m.community_id ? 'active' : ''}`}
                                            onClick={() => setSelectedCommunityId(m.community_id)}
                                        >
                                            {m.name || `Comunidad #${m.community_id}`}
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>

                        <CommunityFeed
                            communityId={selectedCommunityId}
                            entries={feedEntries}
                            onNewPost={() => {}} // Feed will be refetched by React Query on mutation
                            loading={feedLoading}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}