export function formatTime(time) {
    const [hours, minutes] = String(time || '').split(':').map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
        return time;
    }

    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

// Builds the date from its parts so it isn't shifted by time zones ("2030-01-15" alone is read as UTC)
export function getDateParts(date) {
    const [year, month, day] = String(date).split('-').map(Number);
    const value = new Date(year, month - 1, day);

    return {
        weekday: value.toLocaleDateString('en-US', { weekday: 'short' }),
        day,
        month: value.toLocaleDateString('en-US', { month: 'short' }),
    };
}