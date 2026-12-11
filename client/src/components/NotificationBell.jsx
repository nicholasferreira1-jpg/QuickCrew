import { useEffect, useState } from 'react';
import { fetchNotifications, markNotificationsRead } from '../services/api';

const REFRESH_INTERVAL_MS = 30000;

function NotificationBell({ socket }) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    async function loadNotifications() {
        try {
            const data = await fetchNotifications();
            setNotifications(data.notifications);
            setUnreadCount(data.unreadCount);
        } catch (error) {
            console.error('Could not load notifications:', error);
        }
    }

    // Checks every 30 seconds, so new notifications show up within a minute (FP-9) even without live updates
    useEffect(() => {
        loadNotifications();
        const timer = setInterval(loadNotifications, REFRESH_INTERVAL_MS);
        return () => clearInterval(timer);
    }, []);

    async function toggleOpen() {
        const opening = !isOpen;
        setIsOpen(opening);

        if (opening && unreadCount > 0) {
            await markNotificationsRead();
            setUnreadCount(0);
        }
    }

    useEffect(() => {
        if (!socket) {
            return;
        }

        function handleNewNotification({ message }) {
            const liveNotification = {
                id: `live-${Date.now()}`,
                message,
                createdAt: new Date().toISOString(),
                isRead: false,
            };
            setNotifications(previous => [liveNotification, ...previous]);
            setUnreadCount(count => count + 1);
        }

        socket.on('new_notification', handleNewNotification);
        return () => socket.off('new_notification', handleNewNotification);
    }, [socket]);

    return (
        <div className="notification-bell">
            <button className="bell-btn" onClick={toggleOpen} aria-label="Notifications">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && <span className="unread-badge">{unreadCount}</span>}
            </button>

            {isOpen && (
                <div className="notification-panel">
                    {notifications.length === 0 ? (
                        <p className="no-notifications">No notifications yet.</p>
                    ) : (
                        <ul>
                            {notifications.map(notification => (
                                <li key={notification.id} className={notification.isRead ? 'notification' : 'notification unread'}>
                                    <p>{notification.message.replace('QuickCrew: ', '')}</p>
                                    <time>{new Date(notification.createdAt).toLocaleString()}</time>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}

export default NotificationBell;