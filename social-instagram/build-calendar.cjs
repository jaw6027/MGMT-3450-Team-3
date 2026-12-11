'use strict';

const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { calendar } = require('./calendar.js');

function calendarCSV() {
  const headings = ['Day', 'Suggested date', 'Post topic', 'Post hook', 'Format', 'Category', 'Post message', 'Caption', 'Suggested hashtags', 'Call to action'];
  const rows = calendar.map(({ day, date, title, hook, format, category, message, caption, hashtags, cta }) =>
    [day, date, title, hook, format, category, message, caption, hashtags, cta]);
  return [headings, ...rows].map(row =>
    row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')
  ).join('\r\n') + '\r\n';
}

if (require.main === module) writeFileSync(join(__dirname, 'content-calendar.csv'), calendarCSV(), 'utf8');
module.exports = calendarCSV;
