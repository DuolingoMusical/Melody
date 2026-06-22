"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { fetchBadges, fetchUserBadges } from '@/services/gamificationService';
import type { Badge, UserBadge } from '@/types/gamification';
import BadgeGallery from './BadgeGallery';
import BadgeUnlockedModal from './BadgeUnlockedModal';
import Cookies from 'js-cookie';

export default function BadgesSectionWrapper() {
    const [badges, setBadges] = useState<Badge[]>([]);
    const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
    const [loading, setLoading] = useState(true);
    const [showBadgeModal, setShowBadgeModal] = useState(false);
    const [unlockedBadge, setUnlockedBadge] = useState<Badge | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const token = Cookies.get('access_token');
                let userId = null;
                if (token) {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/me/`, { 
                        headers: { Authorization: `Bearer ${token}` } 
                    });
                    const data = await res.json();
                    userId = data.id;
                }

                const [b, ub] = await Promise.all([
                    fetchBadges(),
                    userId ? fetchUserBadges(userId) : Promise.resolve([])
                ]);
                setBadges(b || []);
                setUserBadges(ub || []);

                const todayStr = new Date().toISOString().split('T')[0];
                const newUserBadge = (ub || []).find((u: UserBadge) => u.earned_at?.startsWith(todayStr));
                if (newUserBadge) {
                    const badgeDetails = (b || []).find((badge: Badge) => badge.id === newUserBadge.badge.id);
                    if (badgeDetails) {
                        setUnlockedBadge(badgeDetails);
                        setShowBadgeModal(true);
                    }
                }
            } catch {
                // Silently ignore — UI will fall back to default state
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const progressMap = useMemo(() => {
        const map: Record<number, number> = {};
        userBadges.forEach(ub => { map[ub.badge.id] = 100; });
        return map;
    }, [userBadges]);

    return (
        <div className="fade-in">
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
                🎖️ Insignias
            </h2>
            <p className="text-secondary mb-6">Colecciona logros mientras avanzas en tu aprendizaje musical.</p>
            <BadgeGallery
                badges={badges}
                userBadges={userBadges}
                progressMap={progressMap}
                loading={loading}
            />
            {showBadgeModal && unlockedBadge && (
                <BadgeUnlockedModal
                    badge={unlockedBadge}
                    memberships={[]}
                    onClose={() => setShowBadgeModal(false)}
                />
            )}
        </div>
    );
}
