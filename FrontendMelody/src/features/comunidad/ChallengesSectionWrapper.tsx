"use client";

import React, { useEffect, useState } from 'react';
import { fetchChallenges } from '@/services/gamificationService';
import type { Challenge } from '@/types/gamification';
import ChallengesPanel from './ChallengesPanel';

export default function ChallengesSectionWrapper() {
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await fetchChallenges();
                setChallenges(res || []);
            } catch {
                // Silently ignore — UI will show empty list
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    return (
        <div className="fade-in">
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
                ⚡ Retos Semanales
            </h2>
            <p className="text-secondary mb-6">Completa desafíos para ganar XP extra y escalar en el ranking.</p>
            <ChallengesPanel
                challenges={challenges}
                userProgress={[]}
                loading={loading}
            />
        </div>
    );
}
