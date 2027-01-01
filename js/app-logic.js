const BASE_URL = 'https://justintholath.github.io/Msgs-App/';
const htmlOutput = document.getElementById('html-output');
function escapeHtmlAttr(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

async function main_menu() {
    const baseListUrl = new URL('Sub/list.txt', BASE_URL);
    const res = await fetch(baseListUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${baseListUrl}`);
    const text = await res.text();

    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    let html = '<div class="container"><b>Table of Contents</b> <br><br>';

    for (const line of lines) {
        const [rawFolder, rawCount = '0'] = line.split('||').map(s => s.trim());
        const convFolder = escapeHtmlAttr(rawFolder);
        const fileCount = parseInt(rawCount, 10) || 0;
        const url = `chapter.html?folder=${encodeURIComponent(convFolder)}&count=${fileCount}`;
        html += `<a href="${url}" style="color:blue;text-decoration:none;font-size:16px;">` + `${convFolder}</a><br>`;
    }

    html += '</div>';
    htmlOutput.innerHTML = html;
}


