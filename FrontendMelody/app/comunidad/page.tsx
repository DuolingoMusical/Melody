"use client";

import { Suspense, useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    fetchBadges,
    fetchUserBadges,
    fetchCurrentWeekRanking,
    fetchChallenges,
    fetchSharedAchievements,
    likeSharedAchievement,
    fetchCommunities,
    fetchUserCommunities,
    joinCommunity,
} from '@/services/gamificationService';
import type {
    Badge,
    UserBadge,
    Challenge,
    UserChallenge,
    SharedAchievement,
    Community,
    CommunityMember,
    CommunityPost,
} from '@/types/gamification';
import Cookies from 'js-cookie';

import { LeaderboardTable } from '../../src/features/comunidad/LeaderboardTable';
import type { LeaderboardEntry } from '../../src/features/comunidad/LeaderboardRow';
import CommunityFeed from '../../src/features/comunidad/CommunityFeed';
import CommunityList from '../../src/features/comunidad/CommunityList';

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



    // User details
    const [user, setUser] = useState<any>(null);

    // Ranking data
    const [rankingEntries, setRankingEntries] = useState<LeaderboardEntry[]>([]);
    const [rankingLoading, setRankingLoading] = useState(false);

    // Community data
    const [communities, setCommunities] = useState<Community[]>([]);
    const [memberships, setMemberships] = useState<CommunityMember[]>([]);
    const [communitiesLoading, setCommunitiesLoading] = useState(false);

    // Selected Community for Feed / Ranking
    const [selectedCommunityId, setSelectedCommunityId] = useState<number | null>(null);
    const [rankingScope, setRankingScope] = useState<'global' | 'community'>('global');

    // Feed data
    const [feedEntries, setFeedEntries] = useState<CommunityPost[]>([]);
    const [feedLoading, setFeedLoading] = useState(false);

    // Cargar usuario al inicio
    useEffect(() => {
        if (!Cookies.get('access_token')) {
            router.push('/login');
            return;
        }
        const token = Cookies.get('access_token');
        const headers = { Authorization: `Bearer ${token}` };

        fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/me/`, { headers })
            .then(r => r.json())
            .then(d => setUser(d))
            .catch(() => { });
    }, [router]);

    // Cargar datos según tab activo
    useEffect(() => {
        if (activeTab === 'ranking' && rankingEntries.length === 0) {
            setRankingLoading(true);
            const fetchFn = rankingScope === 'global' || !selectedCommunityId
                ? fetchCurrentWeekRanking()
                : import('@/services/gamificationService').then(m => m.fetchCommunityRanking(selectedCommunityId));

            fetchFn
                .then((data: any[]) => {
                    const list = Array.isArray(data) ? data : [];
                    const adapted: LeaderboardEntry[] = list.map((r, idx) => ({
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
                    setRankingEntries(adapted);
                })
                .catch(() => { }).finally(() => setRankingLoading(false));
        }

        if (activeTab === 'feed' && selectedCommunityId) {
            setFeedLoading(true);
            import('@/services/gamificationService').then(m => m.fetchCommunityPosts(selectedCommunityId))
                .then((data) => setFeedEntries(Array.isArray(data) ? data : []))
                .catch(() => { }).finally(() => setFeedLoading(false));
        }

        if (activeTab === 'comunidades' && communities.length === 0) {
            setCommunitiesLoading(true);
            Promise.all([
                fetchCommunities(),
                user?.id ? fetchUserCommunities(user.id) : Promise.resolve([])
            ]).then(([c, m]) => {
                setCommunities(c || []);
                setMemberships(m || []);
            }).catch(() => { }).finally(() => setCommunitiesLoading(false));
        }
    }, [activeTab, rankingScope, selectedCommunityId, user?.id, communities.length]);

    // Force ranking reload when scope/community changes
    useEffect(() => {
        if (activeTab === 'ranking') {
            setRankingEntries([]); // Clear to trigger effect
        }
    }, [rankingScope, selectedCommunityId, activeTab]);

    // Force feed reload when community changes
    useEffect(() => {
        if (activeTab === 'feed') {
            setFeedEntries([]); // Clear to trigger effect
        }
    }, [selectedCommunityId, activeTab]);

    // Auto-seleccionar la primera comunidad para Feed y Ranking por Comunidad
    useEffect(() => {
        if (!selectedCommunityId && memberships.length > 0) {
            setSelectedCommunityId(memberships[0].community_id);
        }
    }, [memberships, selectedCommunityId]);



    const currentUserId = user?.id ?? 0;

    // Handler para unirse a una comunidad
    const handleJoinCommunity = async (communityId: number) => {
        try {
            const newMembership = await joinCommunity(communityId);
            setMemberships(prev => [...prev, newMembership]);
            // Actualizar member_count optimísticamente
            setCommunities(prev =>
                prev.map(c =>
                    c.id === communityId
                        ? { ...c, member_count: c.member_count + 1 }
                        : c
                )
            );
        } catch {
            // Silently fail — el botón volverá a su estado original
        }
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
                                    onClick={() => setRankingScope('global')}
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
                                        memberships.map(m => (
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
                            loading={communitiesLoading}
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
                                    memberships.map(m => (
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
                            onNewPost={(post) => setFeedEntries([post, ...feedEntries])}
                            loading={feedLoading}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}