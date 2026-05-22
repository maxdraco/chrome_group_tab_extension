#!/usr/bin/env node
/**
 * Generate Tab Group Manager extension icons
 * Uses node-canvas to create PNG files
 */

const fs = require('fs');
const path = require('path');

// Try to load canvas, if not available provide instructions
let Canvas;
try {
    Canvas = require('canvas');
} catch (e) {
    console.error('canvas module not found. Please install it:');
    console.error('  npm install canvas');
    process.exit(1);
}

const { createCanvas } = Canvas;

function createIcon(size, bracketColor = 'rgba(51, 51, 51, 1)') {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Scale factor
    const scale = size / 128.0;

    // Clear background (transparent)
    ctx.clearRect(0, 0, size, size);

    // Helper function to draw rounded rectangle
    function roundRect(x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    // Draw brackets - LARGER, closer to edges
    ctx.strokeStyle = bracketColor;
    ctx.lineWidth = 8 * scale;
    ctx.lineCap = 'round';

    // Left bracket
    ctx.beginPath();
    ctx.moveTo(18 * scale, 12 * scale);
    ctx.quadraticCurveTo(8 * scale, 12 * scale, 8 * scale, 20 * scale);
    ctx.lineTo(8 * scale, 108 * scale);
    ctx.quadraticCurveTo(8 * scale, 116 * scale, 18 * scale, 116 * scale);
    ctx.stroke();

    // Right bracket
    ctx.beginPath();
    ctx.moveTo(110 * scale, 12 * scale);
    ctx.quadraticCurveTo(120 * scale, 12 * scale, 120 * scale, 20 * scale);
    ctx.lineTo(120 * scale, 108 * scale);
    ctx.quadraticCurveTo(120 * scale, 116 * scale, 110 * scale, 116 * scale);
    ctx.stroke();

    // Draw layered windows - LARGER
    const windows = [
        { x: 60, y: 62, w: 55, h: 50, color: 'rgba(66, 133, 244, 0.4)' },   // Blue (back)
        { x: 45, y: 47, w: 55, h: 50, color: 'rgba(147, 51, 234, 0.6)' },   // Purple (middle)
        { x: 30, y: 32, w: 55, h: 50, color: 'rgba(245, 158, 11, 0.8)' },   // Orange (front)
    ];

    windows.forEach(win => {
        ctx.fillStyle = win.color;
        roundRect(
            win.x * scale,
            win.y * scale,
            win.w * scale,
            win.h * scale,
            3 * scale
        );
        ctx.fill();
    });

    return canvas;
}

function main() {
    // Create icons directory
    const iconsDir = path.join(__dirname, 'icons');
    if (!fs.existsSync(iconsDir)) {
        fs.mkdirSync(iconsDir);
    }

    // Generate icons
    const sizes = [16, 48, 128];

    // Generate light mode icons (dark brackets)
    console.log('Generating light mode icons (dark brackets)...');
    sizes.forEach(size => {
        console.log(`  ${size}x${size}...`);
        const canvas = createIcon(size, 'rgba(51, 51, 51, 1)');
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), buffer);
    });

    // Generate dark mode icons (white brackets)
    console.log('\nGenerating dark mode icons (white brackets)...');
    sizes.forEach(size => {
        console.log(`  ${size}x${size}...`);
        const canvas = createIcon(size, 'rgba(255, 255, 255, 0.9)');
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(path.join(iconsDir, `icon${size}-dark.png`), buffer);
    });

    console.log('\n✓ All icons generated successfully!');
    console.log('\nGenerated files:');
    console.log('Light mode:');
    sizes.forEach(size => {
        console.log(`  - icons/icon${size}.png`);
    });
    console.log('\nDark mode:');
    sizes.forEach(size => {
        console.log(`  - icons/icon${size}-dark.png`);
    });
}

main();
