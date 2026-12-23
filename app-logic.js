const BASE_URL = 'https://justintholath.github.io/Msgs-App/';
const htmlOutput = document.getElementById('html-output');

async function main_menu() {
    const baseListUrl = new URL('Sub/list.txt', BASE_URL);
    const res = await fetch(baseListUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${baseListUrl}`);
    const text = await res.text();

    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    let html = '<div class="container">';
    html += 'Table of Contents <br>';

    for (const line of lines) {
        const chapterUrl = new URL(`Sub/${encodeURIComponent(line)}/`, BASE_URL).href;
        html += `<span onclick="GoToChapter('${chapterUrl}')" style="cursor:pointer;color:blue;text-decoration:none;font-size:16px;">${line}</span><br>`;
    }

    html += '</div>';
    htmlOutput.innerHTML = html;
}

async function GoToChapter(chapterUrl) {
    alert(chapterUrl)
    const subListUrl = new URL('list.txt', chapterUrl);
    const res = await fetch(subListUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${subListUrl}`);
    const text = await res.text();

    const files = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const parts = [];
    
    for (const file of files) {
        const fileUrl = new URL(encodeURIComponent(file), chapterUrl);
        const fileRes = await fetch(fileUrl);
        if (!fileRes.ok) throw new Error(`HTTP ${fileRes.status} for ${fileUrl}`);
        parts.push(await fileRes.text());
    }
    const displayText = parts.join('\npb:\n');
    convertMarkdown(displayText);
};


function convertMarkdown(markdownText) {
    try {
        const html_ret = markdownToHtml(markdownText);
        htmlOutput.innerHTML = html_ret;
    } catch (error) {
        htmlOutput.innerHTML = `<p>Error in Native Conversion:</p><pre>${error.message}</pre>`;
        console.error("Native Markdown conversion failed:", error);
    }
};

function markdownToHtml(markdown) {
const escaped = markdown
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return `<pre>${escaped}</pre>`;
}
