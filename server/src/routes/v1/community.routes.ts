import { Router } from 'express';
import {
	communities,
	discoverCommunities,
	getCommunity,
	createCommunity,
	joinCommunity,
	leaveCommunity,
	getCommunityChannels,
	createCommunityChannel,
	getCommunityMessages,
	sendMessage,
	reactToMessage,
	pinMessage,
	requestJoinCommunity,
	moderateCommunity,
	createInviteLink,
} from '../../controllers/community.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authRateLimit } from '../../middleware/rateLimit.middleware';
import { validate } from '../../middleware/validate.middleware';
import { communityMessageSchema, createCommunitySchema, createChannelSchema, joinCommunitySchema, moderationActionSchema, pinMessageSchema } from '../../validators/community.validators';

export const communityRouter = Router();

communityRouter.get('/', authenticate(true), communities);
communityRouter.get('/discover', authenticate(true), discoverCommunities);
communityRouter.post('/create', authenticate(), authRateLimit, validate(createCommunitySchema), createCommunity);
communityRouter.get('/:slugOrId', authenticate(true), getCommunity);
communityRouter.post('/:slugOrId/join', authenticate(), authRateLimit, validate(joinCommunitySchema), joinCommunity);
communityRouter.post('/:slugOrId/leave', authenticate(), leaveCommunity);
communityRouter.post('/:slugOrId/request-join', authenticate(), authRateLimit, validate(joinCommunitySchema), requestJoinCommunity);
communityRouter.get('/:slugOrId/channels', authenticate(true), getCommunityChannels);
communityRouter.post('/:slugOrId/channels', authenticate(), authRateLimit, validate(createChannelSchema), createCommunityChannel);
communityRouter.get('/:slugOrId/messages', authenticate(true), getCommunityMessages);
communityRouter.post('/:slugOrId/messages', authenticate(), authRateLimit, validate(communityMessageSchema), sendMessage);
communityRouter.post('/:slugOrId/messages/:messageId/react', authenticate(), reactToMessage);
communityRouter.post('/:slugOrId/messages/:messageId/pin', authenticate(), validate(pinMessageSchema), pinMessage);
communityRouter.post('/:slugOrId/moderate', authenticate(), authRateLimit, validate(moderationActionSchema), moderateCommunity);
communityRouter.post('/:slugOrId/invite', authenticate(), createInviteLink);
