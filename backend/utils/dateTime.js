const TIME_ZONE = 'Africa/Cairo';

function getCairoParts(date) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  return Object.fromEntries(
    formatter.formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, Number(part.value)])
  );
}

function cairoDateTimeToUtc(dateText, timeText) {
  const desiredAsUtc = Date.parse(`${dateText}T${timeText}:00Z`);
  if (!Number.isFinite(desiredAsUtc)) return null;

  const cairoParts = getCairoParts(new Date(desiredAsUtc));
  const representedAsUtc = Date.UTC(
    cairoParts.year,
    cairoParts.month - 1,
    cairoParts.day,
    cairoParts.hour,
    cairoParts.minute,
    cairoParts.second
  );
  const offset = representedAsUtc - desiredAsUtc;
  return new Date(desiredAsUtc - offset);
}

function getDayOfWeek(dateText) {
  const [year, month, day] = dateText.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay();
}

function isValidDateText(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText || '')) return false;
  const [year, month, day] = dateText.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

module.exports = { cairoDateTimeToUtc, getDayOfWeek, isValidDateText, TIME_ZONE };
