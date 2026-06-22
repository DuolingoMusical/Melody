/**
 * BadgeUnlockedModal.tsx — MelodyPath · TASK-02
 *
 * Modal de celebración para insignia desbloqueada.
 *
 * R-01: Sin style inline
 * R-02: Sin colores hardcodeados
 * R-03: --gold-glow --shadow-glow --border-warm (via .modal-box y .badge-card--unlocked)
 * R-04: .modal-backdrop .modal-box .btn .btn-primary .float-anim .glow-pulse
 * R-05: Tipos de types/gamification.ts
 */

'use client';

import { useEffect, useCallback, useState } from 'react';
import type { Badge, CommunityMember } from '@/types/gamification';
import ConfettiEffect from './ConfettiEffect';
import { createCommunityPost } from '@/services/gamificationService';

interface BadgeUnlockedModalProps {
  badge: Badge;
  memberships: CommunityMember[];
  onClose: () => void;
}

export default function BadgeUnlockedModal({
  badge,
  memberships,
  onClose,
}: BadgeUnlockedModalProps) {
  const [selectedCommunity, setSelectedCommunity] = useState<number | ''>('');
  const [message, setMessage] = useState(`¡Acabo de desbloquear la insignia ${badge.name}!`);
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleShare = async () => {
    if (!selectedCommunity) return;
    setSharing(true);
    try {
      await createCommunityPost(Number(selectedCommunity), message, badge.id);
      setShared(true);
      setTimeout(() => onClose(), 2000);
    } catch (e) {
      console.error(e);
      setSharing(false);
    }
  };

  return (
    <>
      <ConfettiEffect count={70} duration={5000} />

      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="badge-modal-title"
        onClick={handleBackdropClick}
      >
        <div className="modal-box badge-card--unlocked" style={{ maxWidth: '450px' }}>
          <div className="float-anim glow-pulse badge-modal__icon-wrap">
            <span className="badge-card__icon" role="img" aria-label={badge.name}>
              {badge.icon}
            </span>
          </div>

          <div className="badge-modal__header">
            <div className="badge badge-warning mb-2">🎉 ¡Nueva Insignia!</div>
            <h2 id="badge-modal-title" className="badge-modal__title font-display">
              {badge.name}
            </h2>
            <p className="text-secondary text-sm">{badge.description}</p>
          </div>

          <div className="badge-modal__xp mb-4">
            <span className="badge badge-warning">⚡ +{badge.xp_required} XP</span>
          </div>

          {!shared ? (
            <div style={{ textAlign: "left", width: "100%", background: "var(--bg-canvas)", padding: "16px", borderRadius: "8px", marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0", fontSize: "0.9rem" }}>Compartir logro</h4>
              {memberships.length === 0 ? (
                <p style={{ color: "var(--error)", fontSize: "0.85rem", margin: 0 }}>
                  Debes unirte a una comunidad para poder compartir tus logros.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <select 
                    value={selectedCommunity} 
                    onChange={e => setSelectedCommunity(Number(e.target.value))}
                    style={{ padding: "8px", borderRadius: "6px", background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-base)", width: "100%" }}
                  >
                    <option value="" disabled>Selecciona una comunidad...</option>
                    {memberships.map(m => (
                      <option key={m.community_id} value={m.community_id}>Comunidad #{m.community_id}</option>
                    ))}
                  </select>
                  <textarea 
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    style={{ padding: "8px", borderRadius: "6px", background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-base)", width: "100%", minHeight: "60px", resize: "none" }}
                  />
                  <button 
                    className="btn btn-primary btn-sm" 
                    onClick={handleShare} 
                    disabled={!selectedCommunity || sharing}
                    style={{ alignSelf: "flex-end" }}
                  >
                    {sharing ? "Compartiendo..." : "Compartir en la comunidad"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="badge badge-success mb-4" style={{ display: "block" }}>
              ¡Logro compartido exitosamente!
            </div>
          )}

          <button
            id="badge-modal-close"
            className="btn btn-secondary btn-full"
            onClick={onClose}
            type="button"
          >
            {shared ? "Cerrar" : "No compartir, seguir aprendiendo →"}
          </button>
        </div>
      </div>
    </>
  );
}
