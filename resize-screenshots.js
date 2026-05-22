#!/usr/bin/env node
/**
 * Resize screenshots for Chrome Web Store
 * Requirements: 1280x800 or 640x400, JPEG or 24-bit PNG (no alpha)
 */

const fs = require('fs');
const path = require('path');

let Canvas;
try {
    Canvas = require('canvas');
} catch (e) {
    console.error('canvas module not found. Please install it:');
    console.error('  npm install canvas');
    process.exit(1);
}

const { createCanvas, loadImage } = Canvas;

async function resizeScreenshot(inputPath, outputPath, targetWidth, targetHeight) {
    try {
        // Load the image
        const image = await loadImage(inputPath);

        // Calculate dimensions maintaining aspect ratio
        const aspectRatio = image.width / image.height;
        const targetAspect = targetWidth / targetHeight;

        let drawWidth, drawHeight, offsetX = 0, offsetY = 0;

        if (aspectRatio > targetAspect) {
            // Image is wider - fit to width
            drawWidth = targetWidth;
            drawHeight = targetWidth / aspectRatio;
            offsetY = (targetHeight - drawHeight) / 2;
        } else {
            // Image is taller - fit to height
            drawHeight = targetHeight;
            drawWidth = targetHeight * aspectRatio;
            offsetX = (targetWidth - drawWidth) / 2;
        }

        // Create canvas
        const canvas = createCanvas(targetWidth, targetHeight);
        const ctx = canvas.getContext('2d');

        // Fill background with white (no alpha)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        // Draw image centered
        ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

        // Save as PNG (24-bit, no alpha)
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(outputPath, buffer);

        console.log(`✓ Created: ${path.basename(outputPath)} (${targetWidth}x${targetHeight})`);
        return true;
    } catch (error) {
        console.error(`✗ Failed to process ${inputPath}:`, error.message);
        return false;
    }
}

async function main() {
    const screenshotsDir = path.join(__dirname, 'screenshots');
    const outputDir = path.join(__dirname, 'store-screenshots');

    // Create output directory
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir);
    }

    // Check if screenshots directory exists
    if (!fs.existsSync(screenshotsDir)) {
        console.log('Creating screenshots directory...');
        fs.mkdirSync(screenshotsDir);
        console.log('\n📸 Please add your screenshots to the "screenshots" folder');
        console.log('   Supported formats: PNG, JPG, JPEG');
        console.log('   Then run this script again.\n');
        return;
    }

    // Get all image files
    const files = fs.readdirSync(screenshotsDir)
        .filter(f => /\.(png|jpg|jpeg)$/i.test(f))
        .sort();

    if (files.length === 0) {
        console.log('\n📸 No screenshots found in the "screenshots" folder');
        console.log('   Please add some PNG or JPG images and run this script again.\n');
        return;
    }

    console.log(`Found ${files.length} screenshot(s)\n`);
    console.log('Resizing to 1280x800 (Chrome Web Store format)...\n');

    let successCount = 0;

    for (let i = 0; i < files.length && i < 5; i++) {
        const inputPath = path.join(screenshotsDir, files[i]);
        const outputName = `screenshot-${i + 1}.png`;
        const outputPath = path.join(outputDir, outputName);

        const success = await resizeScreenshot(inputPath, outputPath, 1280, 800);
        if (success) successCount++;
    }

    if (files.length > 5) {
        console.log(`\n⚠️  Only processed first 5 images (Chrome Web Store limit)`);
    }

    console.log(`\n✓ Successfully processed ${successCount} screenshot(s)`);
    console.log(`\n📁 Resized screenshots saved to: store-screenshots/`);
    console.log('   Upload these to Chrome Web Store!\n');
}

main();
