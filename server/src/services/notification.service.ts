import { NotificationModel } from '../models/Notification';
import { UserModel } from '../models/User';

// In a real app, you would use expo-server-sdk here
export class NotificationService {
  async sendPushNotification(recipientId: string, title: string, body: string, data?: any, type: string = 'system') {
    // 1. Save to database
    const notification = await NotificationModel.create({
      recipientId,
      title,
      body,
      data,
      type,
    });

    // 2. Fetch user's push token
    const user = await UserModel.findById(recipientId);
    if (!user || !user.pushToken) {
      console.log(`User ${recipientId} has no push token. Saved to DB only.`);
      return notification;
    }

    // 3. Send via Expo Push Service (mocked)
    console.log(`[PUSH NOTIFICATION] Sending to ${user.pushToken}: ${title} - ${body}`);
    
    // Example Expo SDK implementation:
    // const expo = new Expo();
    // await expo.sendPushNotificationsAsync([{
    //   to: user.pushToken,
    //   sound: 'default',
    //   title,
    //   body,
    //   data,
    // }]);

    return notification;
  }

  async sendCampusBroadcast(universityId: string, title: string, body: string, data?: any) {
    // Find all users in this university with a push token
    // This is a naive approach; in production, chunk this using BullMQ
    const users = await UserModel.find({ universityId, pushToken: { $exists: true, $ne: '' } });
    
    console.log(`[BROADCAST] Sending to ${users.length} users at university ${universityId}`);
    
    // In production, bulk insert to NotificationModel and dispatch to queue
  }
}

export const notificationService = new NotificationService();
