export type UserRecord = {
  id: string;
  username: string;
  fullName: string;
  universityId: string;
  credibility: number;
  xp: number;
  level: string;
  avatarUrl?: string;
};

export type UniversityRecord = {
  id: string;
  name: string;
  city: string;
  state?: string;
  color: string;
};

export type PlaceRecord = {
  id: string;
  title: string;
  category: string;
  distanceKm: number;
  rating: number;
  priceLabel: string;
  verified: boolean;
};

export type ReviewRecord = {
  id: string;
  authorId: string;
  placeId: string;
  rating: number;
  caption: string;
  verifiedStay: boolean;
  createdAt: string;
};

export type PostRecord = {
  id: string;
  authorId: string;
  universityId: string;
  type: string;
  caption: string;
  media: string[];
  hype: number;
  createdAt: string;
};

export type MessageRecord = {
  id: string;
  roomId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type NotificationRecord = {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type XpEntryRecord = {
  id: string;
  userId: string;
  reason: string;
  amount: number;
  createdAt: string;
};
