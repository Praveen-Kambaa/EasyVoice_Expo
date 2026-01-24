export const parseReminder = voiceText => {
  console.log('==========================================');
  console.log('RAW INPUT:', `"${voiceText}"`);

  let cleanText = voiceText
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ');

  let reminderTime = new Date();

  // 1. EXTRACT DATE (Same as before, it's working well)
  const numericDateMatch = cleanText.match(
    /(\d{1,2})[\/\-\s](\d{1,2})[\/\-\s](\d{4})/,
  );
  const monthNames = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec',
  ];
  const namedDateMatch = cleanText.match(
    new RegExp(`(${monthNames.join('|')})\\w*\\s+(\\d{1,2})`),
  );

  if (numericDateMatch) {
    reminderTime.setFullYear(
      parseInt(numericDateMatch[3]),
      parseInt(numericDateMatch[2]) - 1,
      parseInt(numericDateMatch[1]),
    );
  } else if (namedDateMatch) {
    reminderTime.setMonth(
      monthNames.indexOf(namedDateMatch[1]),
      parseInt(namedDateMatch[2]),
    );
  }

  // 2. NEW IMPROVED TIME EXTRACTION (Independent of "at")
  // This regex finds "8:00", "8:00am", "8 am", "17:30", etc. anywhere in the text
  const timeMatch = cleanText.match(
    /(\d{1,2})(?::(\d{2}))?\s*(am|pm|p m|a m)?/,
  );

  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    let minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const ampm = timeMatch[3] ? timeMatch[3].replace(/\s/g, '') : null;

    // Standard 12-to-24 hour conversion
    if (ampm === 'pm' && hours < 12) hours += 12;
    if (ampm === 'am' && hours === 12) hours = 0;

    // Safety: If no AM/PM is mentioned but hours are 1-7, user likely means PM
    if (!ampm && hours > 0 && hours < 8) {
      console.log('No AM/PM detected, assuming PM for typical hours.');
      hours += 12;
    }

    reminderTime.setHours(hours, minutes, 0, 0);
    console.log(
      `TIME PARSED: ${hours}:${minutes} (from match: ${timeMatch[0]})`,
    );
  }

  // 3. CLEAN MESSAGE
  // Remove the parts we used for date and time to keep the memo clean
  let message = cleanText
    .replace(/remind me to /g, '')
    .replace(numericDateMatch ? numericDateMatch[0] : '', '')
    .replace(namedDateMatch ? namedDateMatch[0] : '', '')
    .replace(timeMatch ? timeMatch[0] : '', '')
    .replace(/\bat\b/g, '') // remove standalone "at"
    .trim();

  // 4. PAST DATE CHECK
  if (reminderTime <= new Date()) {
    // Only move to tomorrow if NO specific date was mentioned
    if (!numericDateMatch && !namedDateMatch) {
      reminderTime.setDate(reminderTime.getDate() + 1);
    }
  }

  console.log('FINAL RESULT:', reminderTime.toLocaleString());
  console.log('==========================================');

  return {
    message:
      message.charAt(0).toUpperCase() + message.slice(1) || 'Voice Reminder',
    datetime: reminderTime,
  };
};
