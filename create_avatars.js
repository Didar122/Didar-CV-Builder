const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, 'assets/images');
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

const createSVGAvatar = (bg1, bg2, accentColor, id) => `
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="bg_${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}" />
      <stop offset="100%" stop-color="${bg2}" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(#bg_${id})" />
  <circle cx="200" cy="150" r="65" fill="${accentColor}" />
  <path d="M 80 340 C 80 230, 320 230, 320 340 Z" fill="${accentColor}" />
</svg>
`;

const avatars = [
  { name: 'profile1.png', bg1: '#1e1b4b', bg2: '#312e81', accent: '#818cf8' },
  { name: 'profile2.png', bg1: '#064e3b', bg2: '#065f46', accent: '#34d399' },
  { name: 'profile3.png', bg1: '#701a75', bg2: '#831843', accent: '#f472b6' },
  { name: 'profile4.png', bg1: '#0f172a', bg2: '#1e293b', accent: '#38bdf8' }
];

avatars.forEach((a, i) => {
  fs.writeFileSync(path.join(imgDir, a.name), createSVGAvatar(a.bg1, a.bg2, a.accent, i).trim(), 'utf8');
});

console.log('✅ Generated stock profile avatars profile1.png - profile4.png');
