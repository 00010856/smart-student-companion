export function formatTime(value: string) {
  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return value;
}

export function formatDay(value: string) {
  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
    });
  }

  return value.split(" ")[0];
}

export function getRoundedDecimal(value: string) {
  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return date.getHours() + date.getMinutes() / 60;
  }

  return 9.5;
}

export function formatDateRange(start: string, end: string) {
  return `${formatTime(start)} - ${formatTime(end)}`;
}