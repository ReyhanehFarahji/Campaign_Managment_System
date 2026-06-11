const fs = require('fs');
const path = require('path');

const cssSource = path.join(__dirname, 'custom.css');
const docsDir = path.join(__dirname, 'docs');
const stylesDir = path.join(docsDir, 'styles');

// ایجاد پوشه styles اگر وجود نداره
if (!fs.existsSync(stylesDir)) {
    fs.mkdirSync(stylesDir, { recursive: true });
}

// کپی فایل CSS
if (fs.existsSync(cssSource)) {
    fs.copyFileSync(cssSource, path.join(stylesDir, 'custom.css'));
    console.log('✅ فایل CSS کپی شد');
} else {
    console.log('❌ فایل custom.css یافت نشد');
    process.exit(1);
}

// تابع بازگشتی برای اضافه کردن CSS به همه فایل‌های HTML
function addCssToDir(dir, prefix) {
    if (!fs.existsSync(dir)) return;
    
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
        const itemPath = path.join(dir, item);
        const stat = fs.statSync(itemPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'scripts' && item !== 'fonts') {
            addCssToDir(itemPath, '../' + prefix);
        } else if (item.endsWith('.html')) {
            let content = fs.readFileSync(itemPath, 'utf8');
            const cssLink = `    <link rel="stylesheet" href="${prefix}styles/custom.css">\n</head>`;
            
            if (!content.includes('custom.css')) {
                content = content.replace('</head>', cssLink);
                fs.writeFileSync(itemPath, content);
                console.log(`✅ CSS اضافه شد: ${item}`);
            }
        }
    });
}

// شروع از پوشه docs
addCssToDir(docsDir, '');

console.log('🎉 راست‌چین کردن متن‌های فارسی انجام شد!');