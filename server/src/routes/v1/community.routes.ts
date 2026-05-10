import { Router } from 'express';
import { communities, messages, sendMessage } from '../../controllers/community.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createMessageSchema } from '../../validators/content.validators';

export const communityRouter = Router();

communityRouter.get('/', authenticate(), communities);
communityRouter.get('/messages/:roomId', authenticate(), messages);
communityRouter.post('/send-message', authenticate(), validate(createMessageSchema), sendMessage);
