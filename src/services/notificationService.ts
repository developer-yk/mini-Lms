import { NotificationPayload } from "@/types";
import * as Notifications from "expo-notifications";

/**
 * NotificationService - Handles local and push notifications
 * Manages permissions, scheduling, and delivery
 */

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  /**
   * Request notification permissions from user
   * @returns true if permissions granted
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      return finalStatus === "granted";
    } catch (error) {
      console.error("Failed to request notification permissions:", error);
      return false;
    }
  }

  /**
   * Send immediate notification
   * @param payload - Notification content
   * @returns Notification ID
   */
  async sendNotification(payload: NotificationPayload): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: payload.sound !== false ? "default" : undefined,
          badge: payload.badge || 1,
        },
        trigger: null, // Send immediately
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to send notification:", error);
      return null;
    }
  }

  /**
   * Schedule notification for specific time
   * @param payload - Notification content
   * @param triggerDate - When to show notification
   * @returns Notification ID
   */
  async scheduleNotification(
    payload: NotificationPayload,
    triggerDate: Date,
  ): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: payload.sound !== false ? "default" : undefined,
          badge: payload.badge || 1,
        },
        trigger: {
          type: "date",
          date: triggerDate,
        },
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to schedule notification:", error);
      return null;
    }
  }

  /**
   * Schedule repeating notification
   * @param payload - Notification content
   * @param seconds - Repeat interval in seconds
   * @returns Notification ID
   */
  async scheduleRepeatingNotification(
    payload: NotificationPayload,
    seconds: number,
  ): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: payload.sound !== false ? "default" : undefined,
          badge: payload.badge || 1,
        },
        trigger: {
          type: "interval",
          interval: seconds,
          repeats: true,
        },
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to schedule repeating notification:", error);
      return null;
    }
  }

  /**
   * Cancel specific notification
   * @param notificationId - ID to cancel
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error("Failed to cancel notification:", error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Failed to cancel all notifications:", error);
    }
  }

  /**
   * Get all scheduled notifications
   */
  async getScheduledNotifications(): Promise<
    Notifications.NotificationRequest[]
  > {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Failed to get scheduled notifications:", error);
      return [];
    }
  }

  /**
   * Setup listeners for notifications
   * @param onNotificationReceived - Called when notification arrives
   * @param onNotificationSelected - Called when user taps notification
   * @returns Array of cleanup functions
   */
  setupNotificationListeners(
    onNotificationReceived?: (notification: Notifications.Notification) => void,
    onNotificationSelected?: (
      response: Notifications.NotificationResponse,
    ) => void,
  ): (() => void)[] {
    const subscriptions: (() => void)[] = [];

    if (onNotificationReceived) {
      const subscription = Notifications.addNotificationReceivedListener(
        onNotificationReceived,
      );
      subscriptions.push(() => subscription.remove());
    }

    if (onNotificationSelected) {
      const subscription =
        Notifications.addNotificationResponseReceivedListener(
          onNotificationSelected,
        );
      subscriptions.push(() => subscription.remove());
    }

    return subscriptions;
  }

  /**
   * Send bookmark milestone notification
   * @param bookmarkCount - Current bookmark count
   */
  async sendBookmarkNotification(
    bookmarkCount: number,
  ): Promise<string | null> {
    return this.sendNotification({
      title: "Bookmarks Milestone!",
      body: `You've bookmarked ${bookmarkCount} courses. Great progress!`,
      data: { type: "bookmark", count: bookmarkCount },
      sound: true,
      badge: bookmarkCount,
    });
  }

  /**
   * Send inactivity reminder
   */
  async sendReminderNotification(): Promise<string | null> {
    return this.sendNotification({
      title: "Back to Learning",
      body: "You haven't opened the app in a while. Continue your learning journey!",
      data: { type: "reminder" },
      sound: true,
      badge: 1,
    });
  }

  /**
   * Schedule reminder if app inactive for 24 hours
   * @param lastOpenedAt - Last time app was opened
   */
  async scheduleReminderIfInactive(
    lastOpenedAt: Date | null,
  ): Promise<string | null> {
    if (!lastOpenedAt) return null;

    const now = new Date();
    const timeSinceLastOpen = now.getTime() - lastOpenedAt.getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    if (timeSinceLastOpen >= oneDay) {
      return this.sendReminderNotification();
    }

    const reminderTime = new Date(lastOpenedAt.getTime() + oneDay);
    return this.scheduleNotification(
      {
        title: "Back to Learning",
        body: "You haven't opened the app in a while. Continue your learning journey!",
        data: { type: "reminder" },
        sound: true,
      },
      reminderTime,
    );
  }

  /**
   * Handle notification response
   * @param response - Notification response
   */
  async handleNotificationResponse(
    response: Notifications.NotificationResponse,
  ): Promise<{ type: string; data: any }> {
    const { data } = response.notification.request.content;

    return {
      type: data.type || "default",
      data,
    };
  }
}

export const notificationService = new NotificationService();
