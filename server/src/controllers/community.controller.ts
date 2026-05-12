import type { Response } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import { UserModel } from '../models/User';
import { CommunityModel } from '../models/Community';
import { CommunityMemberModel } from '../models/CommunityMember';
import { CommunityChannelModel } from '../models/CommunityChannel';
import { CommunityMessageModel } from '../models/CommunityMessage';
import { CommunityJoinRequestModel } from '../models/CommunityJoinRequest';
import { CommunityModerationLogModel } from '../models/CommunityModerationLog';
import { NotificationModel } from '../models/Notification';

const BAD_WORDS = ['spam', 'scam', 'fake', 'hate', 'abuse', 'porn'];
const DEFAULT_CHANNELS = [
  { name: 'general', slug: 'general', type: 'general' as const },
  { name: 'announcements', slug: 'announcements', type: 'announcements' as const },
  { name: 'events', slug: 'events', type: 'events' as const },
  { name: 'study-help', slug: 'study-help', type: 'study-help' as const },
  { name: 'memes', slug: 'memes', type: 'memes' as const },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function hasProfanity(texts: Array<string | undefined>) {
  const haystack = texts.filter(Boolean).join(' ').toLowerCase();
  return BAD_WORDS.some((word) => haystack.includes(word));
}

function generateInviteCode() {
  return `ch-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function canModerate(role?: string) {
  return role === 'owner' || role === 'admin' || role === 'moderator';
}

async function findCommunity(identifier: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(identifier);
  return CommunityModel.findOne(isObjectId ? { $or: [{ _id: identifier }, { slug: identifier.toLowerCase() }] } : { slug: identifier.toLowerCase() });
}

async function getMembership(communityId: mongoose.Types.ObjectId | string, userId: mongoose.Types.ObjectId | string) {
  return CommunityMemberModel.findOne({ community: communityId, user: userId });
}

async function syncCommunityCounters(communityId: mongoose.Types.ObjectId | string) {
  const [memberCount, messageCount] = await Promise.all([
    CommunityMemberModel.countDocuments({ community: communityId, requestStatus: 'approved', 'banStatus.active': { $ne: true } }),
    CommunityMessageModel.countDocuments({ community: communityId, deleted: { $ne: true } }),
  ]);

  await CommunityModel.findByIdAndUpdate(communityId, {
    memberCount,
    messageCount,
    activityScore: memberCount * 2 + messageCount * 5,
  });
}

async function ensureDefaultChannels(communityId: mongoose.Types.ObjectId, creatorId: mongoose.Types.ObjectId) {
  const existing = await CommunityChannelModel.countDocuments({ community: communityId });
  if (existing > 0) return;

  await CommunityChannelModel.insertMany(
    DEFAULT_CHANNELS.map((channel, position) => ({
      ...channel,
      community: communityId,
      createdBy: creatorId,
      position,
    }))
  );
}

function serializeCommunity(community: any, membership?: any, channels: any[] = []) {
  return {
    id: community._id.toString(),
    name: community.name,
    slug: community.slug,
    description: community.description,
    avatar: community.avatar,
    banner: community.banner,
    category: community.category,
    university: community.university?.toString?.() ?? community.university,
    creator: community.creator?.toString?.() ?? community.creator,
    privacyType: community.privacyType,
    xpRequired: community.xpRequired,
    rules: community.rules ?? [],
    tags: community.tags ?? [],
    memberCount: community.memberCount ?? 0,
    messageCount: community.messageCount ?? 0,
    activityScore: community.activityScore ?? 0,
    inviteCode: community.inviteCode,
    joinApprovalRequired: community.joinApprovalRequired,
    slowModeSeconds: community.slowModeSeconds ?? 0,
    channels: channels.map((channel) => ({
      id: channel._id.toString(),
      name: channel.name,
      slug: channel.slug,
      type: channel.type,
      position: channel.position ?? 0,
    })),
    membership: membership
      ? {
          role: membership.role,
          joinedAt: membership.joinedAt,
          muteStatus: membership.muteStatus,
          banStatus: membership.banStatus,
          requestStatus: membership.requestStatus,
        }
      : null,
  };
}

function serializeMessage(message: any) {
  return {
    id: message._id.toString(),
    community: message.community?.toString?.() ?? message.community,
    channel: message.channel?.toString?.() ?? message.channel,
    sender: {
      id: message.sender?._id?.toString?.() ?? message.sender?.toString?.() ?? message.sender,
      username: message.sender?.username,
      fullName: message.sender?.fullName,
      avatar: message.sender?.avatarUrl,
      level: message.sender?.level,
    },
    content: message.content,
    messageType: message.messageType,
    attachments: message.attachments ?? [],
    reactions: message.reactions ?? [],
    replyTo: message.replyTo
      ? {
          id: message.replyTo._id?.toString?.() ?? message.replyTo.toString(),
          content: message.replyTo.content,
        }
      : null,
    edited: message.edited,
    deleted: message.deleted,
    mentions: message.mentions ?? [],
    seenBy: message.seenBy ?? [],
    pinned: message.pinned,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  };
}

async function validateCreator(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  const hasTrustedBadge = (user.badges ?? []).some((badge) => /trusted reviewer/i.test(String(badge)));
  const hasPrivilegedLevel = ['Campus Guide', 'City Master'].includes(user.level);
  const hasPrivilegedRole = ['moderator', 'admin'].includes(user.role);
  const meetsXp = (user.xp ?? 0) >= 10000;

  if (!(meetsXp || hasTrustedBadge || hasPrivilegedLevel || hasPrivilegedRole)) {
    throw new AppError('You need 10000 XP, Trusted Reviewer, or Campus Guide access to create a community', 403);
  }

  return user;
}

async function ensureMemberCanPost(community: any, membership: any, userId: string) {
  if (!membership) throw new AppError('Join the community first', 403);
  if (membership.banStatus?.active) throw new AppError('You are banned from this community', 403);
  if (membership.muteStatus?.until && new Date(membership.muteStatus.until) > new Date()) {
    throw new AppError('You are muted in this community', 403);
  }

  if (community.slowModeSeconds > 0) {
    const lastMessage = await CommunityMessageModel.findOne({ community: community._id, sender: userId })
      .sort({ createdAt: -1 })
      .lean();
    if (lastMessage) {
      const elapsedSeconds = (Date.now() - new Date(lastMessage.createdAt).getTime()) / 1000;
      if (elapsedSeconds < community.slowModeSeconds) {
        throw new AppError(`Slow mode active. Try again in ${Math.ceil(community.slowModeSeconds - elapsedSeconds)}s`, 429);
      }
    }
  }
}

export const communities = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const page = Number(req.query.page ?? 1);
  const limit = Math.min(Number(req.query.limit ?? 20), 50);
  const category = req.query.category ? String(req.query.category) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;

  const query: any = { searchable: true };
  if (universityId) query.university = universityId;
  if (category) query.category = category;
  if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }, { tags: { $in: [new RegExp(search, 'i')] } }];

  const items = await CommunityModel.find(query)
    .sort({ activityScore: -1, memberCount: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await CommunityModel.countDocuments(query);

  res.json({
    communities: items.map((item: any) => serializeCommunity(item)),
    pagination: { page, limit, total, hasMore: page * limit < total },
  });
});

export const discoverCommunities = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const latitude = req.query.lat ? Number(req.query.lat) : undefined;
  const longitude = req.query.lng ? Number(req.query.lng) : undefined;
  const category = req.query.category ? String(req.query.category) : undefined;

  const baseQuery: any = { searchable: true };
  if (universityId) baseQuery.university = universityId;
  if (category) baseQuery.category = category;

  const items = await CommunityModel.find(baseQuery).sort({ activityScore: -1, memberCount: -1 }).limit(50).lean();
  const nearby = latitude !== undefined && longitude !== undefined
    ? items.filter((community: any) => {
        const coords = community.geoCampusRelation?.coordinates;
        if (!coords) return false;
        const dx = coords[0] - longitude;
        const dy = coords[1] - latitude;
        return Math.sqrt(dx * dx + dy * dy) < 0.12;
      })
    : [];

  res.json({
    recommended: items.slice(0, 8).map((item: any) => serializeCommunity(item)),
    trending: items.slice(0, 8).map((item: any) => serializeCommunity(item)),
    nearby: nearby.slice(0, 8).map((item: any) => serializeCommunity(item)),
  });
});

export const getCommunity = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const membership = req.user?.id ? await getMembership(community._id, req.user.id) : null;
  const channels = await CommunityChannelModel.find({ community: community._id }).sort({ position: 1, createdAt: 1 }).lean();

  res.json({ community: serializeCommunity(community.toObject(), membership, channels) });
});

export const createCommunity = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const user = await validateCreator(userId);
  const { name, description, category, privacyType, tags, rules, avatar, banner, xpRequired, joinApprovalRequired, geoCampusRelation } = req.body;

  if (hasProfanity([name, description, ...(tags ?? []), ...(rules ?? [])])) {
    throw new AppError('Community content contains prohibited language', 400);
  }

  const slug = slugify(name);
  const existing = await CommunityModel.findOne({ university: user.universityId, slug });
  if (existing) throw new AppError('A community with that slug already exists in this university', 409);

  const community = await CommunityModel.create({
    name,
    slug,
    description,
    avatar,
    banner,
    category,
    university: user.universityId,
    creator: userId,
    admins: [userId],
    moderators: [],
    members: [userId],
    xpRequired: xpRequired ?? 10000,
    privacyType,
    rules: rules ?? [],
    tags: tags ?? [],
    memberCount: 1,
    messageCount: 0,
    activityScore: 2,
    geoCampusRelation: geoCampusRelation ?? user.campusLocation,
    inviteCode: privacyType === 'invite-only' ? generateInviteCode() : undefined,
    joinApprovalRequired: privacyType === 'private' || joinApprovalRequired,
  });

  await CommunityMemberModel.create({ user: userId, community: community._id, role: 'owner', requestStatus: 'approved' });
  await ensureDefaultChannels(community._id, user._id);
  await CommunityModerationLogModel.create({ community: community._id, actor: userId, action: 'create-community', reason: 'Community created' });

  const io = req.app.get('io');
  if (io) io.to(`university:${user.universityId}`).emit('community:new', { communityId: community._id.toString(), slug: community.slug });

  res.status(201).json({ community: serializeCommunity(community.toObject()) });
});

export const joinCommunity = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const user = await UserModel.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  const existing = await getMembership(community._id, userId);
  if (existing && existing.requestStatus === 'approved') {
    const channels = await CommunityChannelModel.find({ community: community._id }).sort({ position: 1 }).lean();
    return res.json({ success: true, joined: true, community: serializeCommunity(community.toObject(), existing, channels) });
  }

  const inviteCode = req.body.inviteCode ? String(req.body.inviteCode) : undefined;
  const directJoin = community.privacyType === 'public' || (community.inviteCode && inviteCode === community.inviteCode);

  if (!directJoin) {
    const joinRequest = await CommunityJoinRequestModel.findOneAndUpdate(
      { community: community._id, user: userId },
      { community: community._id, user: userId, message: req.body.message ?? '', status: 'pending' },
      { new: true, upsert: true }
    );
    return res.json({ success: true, joined: false, pending: true, requestId: joinRequest._id.toString() });
  }

  const membership = await CommunityMemberModel.findOneAndUpdate(
    { community: community._id, user: userId },
    { community: community._id, user: userId, role: 'member', requestStatus: 'approved', joinedAt: new Date() },
    { new: true, upsert: true }
  );

  if (!community.members.some((member: any) => String(member) === String(user._id))) community.members.push(user._id);
  await syncCommunityCounters(community._id);
  await CommunityModerationLogModel.create({ community: community._id, actor: userId, action: 'approve-request', reason: 'Direct join', metadata: { inviteCode: Boolean(inviteCode) } });

  const io = req.app.get('io');
  if (io) io.to(`community:${community._id}`).emit('community:member-joined', { communityId: community._id.toString(), userId });

  const channels = await CommunityChannelModel.find({ community: community._id }).sort({ position: 1 }).lean();
  res.json({ success: true, joined: true, community: serializeCommunity(community.toObject(), membership, channels) });
});

export const leaveCommunity = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  await CommunityMemberModel.deleteOne({ community: community._id, user: userId });
  community.members = community.members.filter((member: any) => String(member) !== String(userId));
  await syncCommunityCounters(community._id);
  await CommunityModerationLogModel.create({ community: community._id, actor: userId, action: 'kick', reason: 'Left community' });

  const io = req.app.get('io');
  if (io) io.to(`community:${community._id}`).emit('community:member-left', { communityId: community._id.toString(), userId });

  res.json({ success: true });
});

export const getCommunityChannels = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const channels = await CommunityChannelModel.find({ community: community._id, isArchived: { $ne: true } }).sort({ position: 1, createdAt: 1 }).lean();
  res.json({
    channels: channels.map((channel) => ({ id: channel._id.toString(), name: channel.name, slug: channel.slug, type: channel.type, position: channel.position ?? 0 })),
  });
});

export const createCommunityChannel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const membership = await getMembership(community._id, userId);
  if (!membership || !canModerate(membership.role)) throw new AppError('Only community moderators can create channels', 403);

  const slug = slugify(req.body.name);
  const existing = await CommunityChannelModel.findOne({ community: community._id, slug });
  if (existing) throw new AppError('Channel already exists', 409);

  const channel = await CommunityChannelModel.create({
    community: community._id,
    name: req.body.name,
    slug,
    type: req.body.type,
    permissions: req.body.permissions,
    createdBy: userId,
    position: await CommunityChannelModel.countDocuments({ community: community._id }),
  });

  res.status(201).json({ channel: { id: channel._id.toString(), name: channel.name, slug: channel.slug, type: channel.type } });
});

export const getCommunityMessages = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const page = Number(req.query.page ?? 1);
  const limit = Math.min(Number(req.query.limit ?? 30), 100);
  const channelSlug = req.query.channelSlug ? String(req.query.channelSlug) : 'general';

  const channel = await CommunityChannelModel.findOne({ community: community._id, slug: channelSlug, isArchived: { $ne: true } });
  if (!channel) throw new AppError('Channel not found', 404);

  const query = { community: community._id, channel: channel._id };
  const total = await CommunityMessageModel.countDocuments(query);
  const items = await CommunityMessageModel.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('sender', 'username fullName avatarUrl level')
    .populate('replyTo', 'content sender createdAt')
    .lean();

  res.json({
    messages: items.map((item: any) => serializeMessage(item)),
    pagination: { page, limit, total, hasMore: page * limit < total },
    channel: { id: channel._id.toString(), name: channel.name, slug: channel.slug, type: channel.type },
  });
});

export const messages = getCommunityMessages;

export const sendMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const slugOrId = req.params.slugOrId ?? req.body.slugOrId ?? req.body.roomId ?? req.body.communityId;
  const community = await findCommunity(String(slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const membership = await getMembership(community._id, userId);
  await ensureMemberCanPost(community, membership, userId);

  const channel = req.body.channelId
    ? await CommunityChannelModel.findOne({ _id: req.body.channelId, community: community._id })
    : await CommunityChannelModel.findOne({ community: community._id, slug: 'general' });
  if (!channel) throw new AppError('Channel not found', 404);

  const content = String(req.body.content ?? req.body.body ?? '').trim();
  if (!content) throw new AppError('Message content is required', 400);
  if (hasProfanity([content])) throw new AppError('Message contains prohibited language', 400);

  const mentionedIds: string[] = Array.isArray(req.body.mentions) ? req.body.mentions : [];
  const replyTo = req.body.replyTo && mongoose.Types.ObjectId.isValid(req.body.replyTo) ? req.body.replyTo : undefined;
  const message = await CommunityMessageModel.create({
    sender: userId,
    community: community._id,
    channel: channel._id,
    content,
    messageType: req.body.messageType ?? 'text',
    attachments: req.body.attachments ?? [],
    replyTo,
    mentions: mentionedIds,
  });

  await syncCommunityCounters(community._id);
  if (membership) {
    membership.lastSeenAt = new Date();
    membership.reputationInCommunity += 1;
    await membership.save();
  }
  await CommunityModerationLogModel.create({ community: community._id, actor: userId, action: 'create-community', reason: 'Message sent', metadata: { channelId: channel._id.toString() } });

  if (mentionedIds.length > 0) {
    await NotificationModel.insertMany(
      mentionedIds.map((targetUserId) => ({
        recipientId: targetUserId,
        senderId: userId,
        type: 'reply',
        title: `Mentioned in ${community.name}`,
        body: content.slice(0, 160),
        data: { actionUrl: `/community/${community.slug}` },
      }))
    );
  }

  const hydrated = await CommunityMessageModel.findById(message._id)
    .populate('sender', 'username fullName avatarUrl level')
    .populate('replyTo', 'content sender createdAt')
    .lean();

  const io = req.app.get('io');
  if (io) {
    io.to(`community:${community._id}:channel:${channel._id}`).emit('community:message:new', serializeMessage(hydrated));
    io.to(`community:${community._id}`).emit('community:activity', { communityId: community._id.toString(), messageCount: (community.messageCount ?? 0) + 1 });
  }

  res.status(201).json({ success: true, message: serializeMessage(hydrated) });
});

export const reactToMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const message = await CommunityMessageModel.findOne({ _id: req.params.messageId, community: community._id });
  if (!message) throw new AppError('Message not found', 404);

  const emoji = String(req.body.emoji);
  const existingReaction = message.reactions.find((reaction: any) => reaction.emoji === emoji);
  if (existingReaction) {
    const hasReacted = existingReaction.userIds.some((id: any) => String(id) === String(userId));
    if (hasReacted) existingReaction.userIds = existingReaction.userIds.filter((id: any) => String(id) !== String(userId));
    else existingReaction.userIds.push(new mongoose.Types.ObjectId(userId));
    const filteredReactions = message.reactions.filter((reaction: any) => reaction.userIds.length > 0);
    message.set('reactions', filteredReactions);
  } else {
    message.reactions.push({ emoji, userIds: [userId] } as any);
  }

  await message.save();
  res.json({ success: true });
});

export const pinMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const membership = await getMembership(community._id, userId);
  if (!membership || !canModerate(membership.role)) throw new AppError('Insufficient permissions', 403);

  const message = await CommunityMessageModel.findOne({ _id: req.params.messageId, community: community._id });
  if (!message) throw new AppError('Message not found', 404);

  message.pinned = req.body.pinned ?? true;
  message.pinnedBy = new mongoose.Types.ObjectId(userId);
  await message.save();

  community.pinnedAnnouncementId = message._id as any;
  await community.save();

  await CommunityModerationLogModel.create({ community: community._id, actor: userId, targetMessage: message._id, action: message.pinned ? 'pin-message' : 'unpin-message', reason: req.body.reason ?? '' });
  res.json({ success: true });
});

export const requestJoinCommunity = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const request = await CommunityJoinRequestModel.findOneAndUpdate(
    { community: community._id, user: userId },
    { community: community._id, user: userId, message: req.body.message ?? '', status: 'pending' },
    { new: true, upsert: true }
  );

  res.status(201).json({ success: true, requestId: request._id.toString() });
});

export const moderateCommunity = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const membership = await getMembership(community._id, userId);
  if (!membership || !canModerate(membership.role)) throw new AppError('Insufficient permissions', 403);

  const { action, targetUserId, targetMessageId, requestId, reason, durationMinutes } = req.body;
  const logBase = { community: community._id, actor: userId, reason: reason ?? '', metadata: { durationMinutes } };

  if (action === 'approve-request' || action === 'reject-request') {
    if (!requestId) throw new AppError('requestId required', 400);
    const request = await CommunityJoinRequestModel.findById(requestId);
    if (!request || String(request.community) !== String(community._id)) throw new AppError('Join request not found', 404);

    request.status = action === 'approve-request' ? 'approved' : 'rejected';
    request.reviewedBy = userId as any;
    request.reviewedAt = new Date();
    await request.save();

    if (action === 'approve-request') {
      await CommunityMemberModel.findOneAndUpdate(
        { community: community._id, user: request.user },
        { community: community._id, user: request.user, role: 'member', requestStatus: 'approved', joinedAt: new Date() },
        { upsert: true }
      );
      community.members = Array.from(new Set([...community.members.map(String), String(request.user)])).map((id) => new mongoose.Types.ObjectId(id));
      await syncCommunityCounters(community._id);
    }

    await CommunityModerationLogModel.create({ ...logBase, targetUser: request.user, action });
    return res.json({ success: true });
  }

  if (action === 'delete-message') {
    if (!targetMessageId) throw new AppError('targetMessageId required', 400);
    const message = await CommunityMessageModel.findOne({ _id: targetMessageId, community: community._id });
    if (!message) throw new AppError('Message not found', 404);
    message.deleted = true;
    message.content = 'This message was removed by moderation.';
    await message.save();
    await CommunityModerationLogModel.create({ ...logBase, targetMessage: message._id, action });
    return res.json({ success: true });
  }

  if (!targetUserId) throw new AppError('targetUserId required', 400);
  const member = await CommunityMemberModel.findOne({ community: community._id, user: targetUserId });
  if (!member) throw new AppError('Member not found', 404);

  if (action === 'mute') {
    member.muteStatus = { until: durationMinutes ? new Date(Date.now() + durationMinutes * 60 * 1000) : undefined, reason: reason ?? '' } as any;
  }

  if (action === 'ban') {
    member.banStatus = { active: true, until: durationMinutes ? new Date(Date.now() + durationMinutes * 60 * 1000) : undefined, reason: reason ?? '' } as any;
  }

  if (action === 'kick') {
    await CommunityMemberModel.deleteOne({ _id: member._id });
    community.members = community.members.filter((memberId: any) => String(memberId) !== String(targetUserId));
    await syncCommunityCounters(community._id);
  } else {
    await member.save();
  }

  await CommunityModerationLogModel.create({ ...logBase, targetUser: targetUserId, action });
  res.json({ success: true });
});

export const createInviteLink = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const community = await findCommunity(String(req.params.slugOrId));
  if (!community) throw new AppError('Community not found', 404);

  const membership = await getMembership(community._id, userId);
  if (!membership || !canModerate(membership.role)) throw new AppError('Insufficient permissions', 403);

  community.inviteCode = community.inviteCode || generateInviteCode();
  await community.save();

  res.json({ success: true, inviteCode: community.inviteCode, inviteUrl: `/community/${community.slug}?invite=${community.inviteCode}` });
});
