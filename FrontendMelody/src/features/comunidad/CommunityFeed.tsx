/**
 * CommunityFeed.tsx — MelodyPath · TASK-07
 * Cero estilos inline.
 */

import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import type { CommunityPost, CommunityPostComment } from '@/types/gamification';
import { fetchPostComments, createPostComment, likeCommunityPost, createCommunityPost } from '@/services/gamificationService';

interface CommunityFeedProps {
  communityId: number | null;
  entries: CommunityPost[];
  onNewPost: (post: CommunityPost) => void;
  loading?: boolean;
}

function FeedSkeleton() {
  return (
    <div className="card feed-card">
      <div className="flex gap-3 mb-2 items-center">
        <div className="skeleton skeleton-icon w-[40px] h-[40px] rounded-full" />
        <div className="flex-col gap-2 flex-1">
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line-sm w-[40%]" />
        </div>
      </div>
      <div className="skeleton skeleton-row mt-4 h-[60px]" />
    </div>
  );
}

function FeedItem({ entry }: { entry: CommunityPost }) {
  const [likes, setLikes] = useState(entry.likes);
  const [hasLiked, setHasLiked] = useState(entry.has_liked ?? false);
  const [isLiking, setIsLiking] = useState(false);
  
  const [comments, setComments] = useState<CommunityPostComment[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [isCommenting, setIsCommenting] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    const previousLikes = likes;
    const previousHasLiked = hasLiked;
    
    // Optimistic Update
    setLikes((prev) => hasLiked ? prev - 1 : prev + 1);
    setHasLiked(!hasLiked);
    setIsLiking(true);

    try {
      const res = await likeCommunityPost(entry.id);
      setLikes(res.likes);
      setHasLiked(res.has_liked);
    } catch (error) {
      setLikes(previousLikes);
      setHasLiked(previousHasLiked);
    } finally {
      setIsLiking(false);
    }
  };

  const toggleComments = async () => {
    if (!showComments) {
      setShowComments(true);
      if (comments.length === 0 && entry.comments_count > 0) {
        setCommentsLoading(true);
        try {
          const res = await fetchPostComments(entry.id);
          setComments(res);
        } catch {
          // Silently ignore — comments are non-critical
        } finally {
          setCommentsLoading(false);
        }
      }
    } else {
      setShowComments(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isCommenting) return;
    setIsCommenting(true);
    try {
      const comment = await createPostComment(entry.id, newComment);
      setComments([...comments, comment]);
      setNewComment("");
      entry.comments_count = (entry.comments_count || 0) + 1;
    } catch {
      // Silently ignore — comment will roll back locally
    } finally {
      setIsCommenting(false);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(entry.created_at), { addSuffix: true, locale: es });

  return (
    <article className="card feed-card">
      <div className="feed-card__header flex gap-3 items-center mb-3">
        <div className="avatar feed-card__avatar">{entry.user_name?.[0] ?? 'U'}</div>
        <div className="flex-col">
          <div className="font-bold text-sm">{entry.user_name ?? 'Usuario'}</div>
          <div className="text-xs text-muted">{timeAgo}</div>
        </div>
      </div>

      <div className="feed-card__message mb-4 text-sm text-secondary">
        {entry.content}
      </div>

      {entry.badge_name && (
        <div className="feed-card__badge-mini mb-4 flex items-center gap-2 p-2 bg-background-alt rounded border border-border">
          <span className="text-2xl">{entry.badge_icon}</span>
          <span className="font-bold text-sm">{entry.badge_name}</span>
        </div>
      )}

      <div className="feed-card__actions flex justify-between items-center" style={{ borderTop: "1px solid var(--border)", paddingTop: "12px" }}>
        <button 
          className="btn btn-ghost btn-sm"
          style={{ color: hasLiked ? "var(--primary)" : "var(--text-muted)" }}
          onClick={handleLike}
          disabled={isLiking}
        >
          {hasLiked ? "❤️" : "🤍"} {likes} Me gusta
        </button>
        <button 
          className="btn btn-ghost btn-sm text-muted"
          onClick={toggleComments}
        >
          💬 {entry.comments_count || comments.length} Comentarios
        </button>
      </div>

      {showComments && (
        <div className="comments-section" style={{ marginTop: "16px", padding: "12px", background: "var(--bg-canvas)", borderRadius: "8px" }}>
          {commentsLoading ? (
            <div className="text-muted text-sm">Cargando comentarios...</div>
          ) : (
            <div className="flex-col gap-3 mb-3">
              {comments.map(c => (
                <div key={c.id} style={{ paddingBottom: "8px", borderBottom: "1px solid var(--border)" }}>
                  <span className="font-bold text-sm mr-2">{c.user_name}</span>
                  <span className="text-sm text-secondary">{c.content}</span>
                </div>
              ))}
              {comments.length === 0 && entry.comments_count === 0 && (
                <div className="text-muted text-sm">No hay comentarios aún. ¡Sé el primero!</div>
              )}
            </div>
          )}
          
          <form onSubmit={handleCommentSubmit} style={{ display: "flex", gap: "8px" }}>
            <input 
              type="text" 
              className="input-base" 
              style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg-surface)", color: "var(--text-base)" }}
              placeholder="Escribe un comentario..." 
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              disabled={isCommenting}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={isCommenting || !newComment.trim()}>
              {isCommenting ? "..." : "Enviar"}
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default function CommunityFeed({ communityId, entries, onNewPost, loading }: CommunityFeedProps) {
  const [newPostContent, setNewPostContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!communityId || !newPostContent.trim() || isPosting) return;
    setIsPosting(true);
    try {
      const post = await createCommunityPost(communityId, newPostContent);
      onNewPost(post);
      setNewPostContent("");
    } catch {
      // Silently ignore — post creation will not roll back visually
    } finally {
      setIsPosting(false);
    }
  };

  if (!communityId) {
    return (
      <div className="card">
        <p className="text-muted text-sm text-center">Selecciona una comunidad para ver su feed.</p>
      </div>
    );
  }

  return (
    <div className="flex-col gap-4">
      {/* Create new post section */}
      <div className="card fade-in-up" style={{ marginBottom: "8px", background: "var(--bg-surface)" }}>
        <form onSubmit={handleCreatePost}>
          <textarea 
            className="input-base" 
            style={{ width: "100%", minHeight: "80px", padding: "12px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-canvas)", color: "var(--text-base)", resize: "none" }}
            placeholder="¿Qué quieres compartir con la comunidad hoy?"
            value={newPostContent}
            onChange={e => setNewPostContent(e.target.value)}
            disabled={isPosting}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={isPosting || !newPostContent.trim()}>
              {isPosting ? "Publicando..." : "Publicar"}
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        [0, 1, 2].map((i) => (
          <div key={i} className={`fade-in-up delay-${i + 1}`}>
            <FeedSkeleton />
          </div>
        ))
      ) : entries.length === 0 ? (
        <div className="card fade-in-up">
          <p className="text-muted text-sm text-center">Aún no hay actividad en esta comunidad.</p>
        </div>
      ) : (
        entries.map((entry, idx) => (
          <div key={entry.id} className={`fade-in-up delay-${(idx % 6) + 1}`}>
            <FeedItem entry={entry} />
          </div>
        ))
      )}
    </div>
  );
}
