const fs = require('fs');
const path = require('path');

const cssSource = path.join(__dirname, 'custom.css');
const docsDir = path.join(__dirname, 'docs');
const stylesDir = path.join(docsDir, 'styles');

if (!fs.existsSync(stylesDir)) {
    fs.mkdirSync(stylesDir, { recursive: true });
}

if (fs.existsSync(cssSource)) {
    fs.copyFileSync(cssSource, path.join(stylesDir, 'custom.css'));
    console.log('✅ CSS کپی شد');
}

function addCss(dir, prefix) {
    if (!fs.existsSync(dir)) return;
    
    fs.readdirSync(dir).forEach(item => {
        const itemPath = path.join(dir, item);
        const stat = fs.statSync(itemPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'scripts' && item !== 'fonts') {
            addCss(itemPath, '../' + prefix);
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

addCss(docsDir, '');
console.log('🎉 راست‌چین شد!');