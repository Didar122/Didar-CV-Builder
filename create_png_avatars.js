const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, 'assets/images');
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

const createDataURLAvatar = (bg1, bg2, accentColor, label) => {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg1}" />
          <stop offset="100%" stop-color="${bg2}" />
        </linearGradient>
      </defs>
      <rect width="300" height="300" rx="40" fill="url(#bg)" />
      <circle cx="150" cy="115" r="50" fill="${accentColor}" />
      <path d="M 60 260 C 60 175, 240 175, 240 260 Z" fill="${accentColor}" />
      <text x="150" y="285" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">${label}</text>
    </svg>`;
};

const avatars = [
  { name: 'profile1.png', bg1: '#1e1b4b', bg2: '#312e81', accent: '#818cf8', label: 'Avatar 1' },
  { name: 'profile2.png', bg1: '#064e3b', bg2: '#065f46', accent: '#34d399', label: 'Avatar 2' },
  { name: 'profile3.png', bg1: '#701a75', bg2: '#831843', accent: '#f472b6', label: 'Avatar 3' },
  { name: 'profile4.png', bg1: '#0f172a', bg2: '#1e293b', accent: '#38bdf8', label: 'Avatar 4' }
];

avatars.forEach(a => {
  fs.writeFileSync(path.join(imgDir, a.name), createDataURLAvatar(a.bg1, a.bg2, a.accent, a.label), 'utf8');
});

console.log('✅ Generated profile1.png - profile4.png avatar files');
