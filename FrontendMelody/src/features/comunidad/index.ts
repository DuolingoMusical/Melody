export type {
  Badge,
  UserBadge,
  Ranking,
  Challenge,
  UserChallenge,
  Community,
  CommunityMember,
  SharedAchievement,
} from '@/types/gamification';

export {
  fetchBadges,
  fetchUserBadges,
  fetchCommunities,
  joinCommunity,
  fetchUserCommunities,
  fetchCurrentWeekRanking,
  fetchChallenges,
  fetchSharedAchievements,
  likeSharedAchievement,
} from '@/services/gamificationService';

export type { ChallengesResponse } from '@/services/gamificationService';

export { default as BadgeGallery } from './BadgeGallery';
export { default as BadgeUnlockedModal } from './BadgeUnlockedModal';
export { default as CommunityList } from './CommunityList';
export { default as ChallengesPanel } from './ChallengesPanel';
export { LeaderboardRow } from './LeaderboardRow';
export { LeaderboardTable } from './LeaderboardTable';
