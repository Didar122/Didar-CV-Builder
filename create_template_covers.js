const fs = require('fs');
const path = require('path');
const { createCanvas } = (() => {
    try { return require('canvas'); } catch (_) { return {}; }
})();

const tplDir = path.join(__dirname, 'templates');
if (!fs.existsSync(tplDir)) fs.mkdirSync(tplDir, { recursive: true });

// Minimal PNG generator if canvas is not installed
const createBase64PNG = (width, height, bgColorHex, accentHex, label) => {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <rect width="100%" height="100%" fill="${bgColorHex}"/>
        <rect x="0" y="0" width="${width}" height="50" fill="${accentHex}"/>
        <circle cx="${width/2}" cy="100" r="30" fill="${accentHex}" opacity="0.8"/>
        <rect x="20" y="150" width="${width - 40}" height="10" rx="4" fill="${accentHex}"/>
        <rect x="20" y="170" width="${width - 80}" height="8" rx="4" fill="#94a3b8"/>
        <rect x="20" y="185" width="${width - 60}" height="8" rx="4" fill="#64748b"/>
        <text x="${width/2}" y="${height - 20}" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">${label}</text>
    </svg>`;
};

const templates = [
    { name: 'modern.png', bg: '#0f172a', accent: '#6366f1', label: 'Modern' },
    { name: 'professional.png', bg: '#1c1917', accent: '#f59e0b', label: 'Professional' },
    { name: 'minimal.png', bg: '#1e293b', accent: '#38bdf8', label: 'Minimal' },
    { name: 'creative.png', bg: '#311b92', accent: '#ec4899', label: 'Creative' }
];

templates.forEach(t => {
    const svgContent = createBase64PNG(300, 420, t.bg, t.accent, t.label);
    const filePath = path.join(tplDir, t.name);
    fs.writeFileSync(filePath, svgContent, 'utf8');
});

console.log('✅ Generated cover images in templates/ folder');
