import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Heart, MessageCircle, UserPlus, MapPin, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/lib/userContext";
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, type Notification } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

function getNotificationIcon(type: string) {
  switch (type) {
    case 'like':
      return <Heart className="h-5 w-5 text-red-500" />;
    case 'comment':
      return <MessageCircle className="h-5 w-5 text-blue-500" />;
    case 'follow':
      return <UserPlus className="h-5 w-5 text-[#000080]" />;
    case 'checkin':
      return <MapPin className="h-5 w-5 text-green-500" />;
    default:
      return <Heart className="h-5 w-5 text-gray-400" />;
  }
}

export default function Notifications() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  
  const { data: notifications = [], isLoading } = useNotifications(currentUser?.id || '');
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = notifications.filter(n => n.isRead === 0).length;

  const handleNotificationClick = (notification: Notification) => {
    if (notification.isRead === 0) {
      markRead.mutate(notification.id);
    }
    
    if (notification.type === 'follow' && notification.actorId) {
      navigate(`/profile/${notification.actorId}`);
    } else if (notification.postId) {
      navigate('/feed');
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#000080] italic text-xl">Notifications</h1>
          {unreadCount > 0 ? (
            <button 
              onClick={() => currentUser && markAllRead.mutate(currentUser.id)}
              className="text-sm text-[#000080] font-medium"
              data-testid="button-mark-all-read"
            >
              Mark all read
            </button>
          ) : (
            <div className="w-20" />
          )}
        </div>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#000080]" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Heart className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">No notifications yet</h3>
          <p className="text-gray-500 text-sm">When someone interacts with you, you'll see it here</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {notifications.map((notification) => (
            <motion.button
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className={`w-full flex items-start gap-3 p-4 text-left transition-colors ${
                notification.isRead === 0 ? 'bg-[#000080]/5' : 'bg-white'
              }`}
              whileTap={{ scale: 0.98 }}
              data-testid={`notification-${notification.id}`}
            >
              {/* Actor Avatar */}
              <div className="relative">
                <img 
                  src={notification.actor?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'} 
                  alt=""
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                  {getNotificationIcon(notification.type)}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  <span className="font-medium">{notification.actor?.fullName || 'Someone'}</span>{' '}
                  <span className="text-gray-600">{notification.message}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                </p>
              </div>

              {/* Unread Indicator */}
              {notification.isRead === 0 && (
                <div className="w-2 h-2 bg-[#000080] rounded-full mt-2" />
              )}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
