const timeZone = 'Europe/Athens';
const dateFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23'
});

function getParts(date) {
    return dateFormatter.formatToParts(date).reduce((parts, part) => {
        if (part.type !== 'literal') {
            parts[part.type] = Number(part.value);
        }
        return parts;
    }, {});
}

function getAthensMonthStart(date, monthOffset) {
    const localDate = getParts(date);
    const monthStart = new Date(Date.UTC(localDate.year, localDate.month - 1 + monthOffset, 1));
    const year = monthStart.getUTCFullYear();
    const month = monthStart.getUTCMonth();
    const noonUtc = new Date(Date.UTC(year, month, 1, 12));
    const localNoon = getParts(noonUtc);
    const timeZoneOffset = Date.UTC(
        localNoon.year,
        localNoon.month - 1,
        localNoon.day,
        localNoon.hour,
        localNoon.minute,
        localNoon.second
    ) - noonUtc.getTime();

    return new Date(Date.UTC(year, month, 1) - timeZoneOffset);
}

function getAthensMonthBounds(date = new Date()) {
    return {
        previousMonthStart: getAthensMonthStart(date, -1),
        currentMonthStart: getAthensMonthStart(date, 0),
        nextMonthStart: getAthensMonthStart(date, 1)
    };
}

function calculatePercentage(current, previous) {
    if (previous === 0) {
        return current === 0 ? 0 : null;
    }

    return Number((((current - previous) / previous) * 100).toFixed(2));
}

module.exports = { calculatePercentage, getAthensMonthBounds };
