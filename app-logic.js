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

        html += `<span onclick="GoToChapter('${encodeURIComponent(convFolder)}', ${fileCount})" `
            + `style="cursor:pointer;color:blue;text-decoration:none;font-size:16px;">`
            + `${convFolder}</span><br>`;
    }

    html += '</div>';
    htmlOutput.innerHTML = html;
}

async function GoToChapter(convFolder, fileCount = 0) {
    const count = Number(fileCount) || 0;
    const chapterUrl = new URL(`Sub/${convFolder}/`, BASE_URL).href;

    if (count === 0) {
        htmlOutput.innerHTML = '<div class="container">No files listed for this section.</div>';
        return;
    }

    htmlOutput.innerHTML = '<div class="container">Loading...</div>';

    const files = [];
    for (let i = 1; i <= count; i++) {
        const num = String(i).padStart(3, '0');
        files.push(`${convFolder}_${num}.txt`);
    }

    try {
        const parts = await Promise.all(
            files.map(async (file) => {
                const fileUrl = new URL(file, chapterUrl);
                const fileRes = await fetch(fileUrl);
                if (!fileRes.ok) {
                    throw new Error(`Missing file: ${file} (HTTP ${fileRes.status})`);
                }
                return fileRes.text();
            })
        );

        const displayText = parts.join('\npb:\n');
        convertMarkdown(displayText);
    } catch (error) {
        const message = String(error?.message || error)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        htmlOutput.innerHTML =
            '<div class="container">' +
            '<span onclick="main_menu()" style="cursor:pointer;color:blue;text-decoration:none;font-size:16px;">Back</span><br><br>' +
            `<b>Error loading chapter:</b><br><pre>${message}</pre>` +
            '</div>';
    }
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

const TABLE_COL_WIDTHS = {
    t2: 20,
    tq: 25,
    th: 16.66,
    ts: 14.29,
    to: 12.5,
    t3: 30,
    t5: 50
};
const HTML_ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

function markdownToHtml(markdown) {

    const isMobile = window.innerWidth <= 600;
    const MAX_PAGE_PIXEL = isMobile ? 600 : 950;
    const MAX_TOC_PIXEL  = isMobile ? 420 : 650;
    const CHARS_PER_LINE = isMobile ? 45 : 94;
    const LINE_PX = isMobile ? 21 : 15; // Accounts for taller wrapped lines on mobile
    const indentSingle = isMobile ? 10 : 18;
    const indentDouble = isMobile ? 20 : 36;

    const escaped = markdown.replace(/[&<>]/g, ch => HTML_ESCAPE_MAP[ch]);
    const lines = (escaped + "\n").split('\n');
    
    const renderPageBar = (pageNum) =>
    '<hr><div style="display: flex; justify-content: space-between; align-items: center;">' +
    '<span onclick="main_menu()" style="cursor: pointer; color: blue; text-decoration: none; font-size: 16px;">Main Menu</span>' +
    '<span onclick="window.scrollTo(0, 0)" style="cursor: pointer; color: blue; text-decoration: none; font-size: 16px;">Page ' 
    + pageNum + '</span>' + '</div><hr>';

    let page_pixel = 0;
    let page_control_flag = -2;
    let cpage = 1;
    let h1_count = 1; let h2_count = 1; let h3_count = 1;
    let curr_toc_page = 1;
    let hdr_flag = 0;

    var col_lines = "";
    let table_length = 0;
    let table_last_width = 0;
    const hdr_name = ["",""]
    let table_height = 30;

    const toc = [];
    const html = [];
    let page_build = [];

    toc.push(
        '<div class="container">',
        '<span onclick="main_menu()" style="cursor:pointer;color:blue;text-decoration:none;font-size:16px;">Back</span><br>'
    );
    let toc_pixel = 56;

    for (let line_i = 0; line_i < (lines.length - 1); line_i++) {
        const line = lines[line_i]; // The current line

        const hdr_chk = line?.substring(0, 3) ?? ''; // Returns '' instead of undefined
        const restOfLine = line?.slice(3) ?? '';
        
        switch (hdr_chk) {
            case "===":
                break;
            case "h0:":
                toc.push('<h1>' + restOfLine + '</h1>');
                toc_pixel += 15;
                document.title = restOfLine
                break;
            case "h1:":
                if (page_pixel > 100) {
                    html.push('<div class="container">');
                    if (hdr_flag > 0) html.push('<p class="page-header">' + hdr_name.join(': ') + '</p>');
                    html.push(
                        '<div style="height: 25px;"></div>' + page_build.join('') + '</div>',
                        renderPageBar(cpage)
                    ); 
                    page_build = [];
                    page_pixel = 0;
                    hdr_flag = 0;
                    cpage += 1
                };
                hdr_name [0] = restOfLine; hdr_name [1] = "";
                page_build.push(
                    '<h1 id="' + 'S' + h1_count + '">' + restOfLine + '</h1>'
                );
                toc.push(
                    '<br><a href="#' + 'S' + h1_count + '" style="text-decoration: none;">',
                    restOfLine + ' ...p' + cpage + '</a><br>'
                );
                h1_count += 1;
                h2_count = 1; h3_count = 1;
                toc_pixel += 15;
                page_pixel += 50;
                page_control_flag = -2;
                break;
            case "h2:":
                hdr_name [1] = restOfLine
                page_build.push(
                    '<h2 id="' + 'S' + h1_count + 'C' + h2_count + '">' + restOfLine + '</h2>'
                );
                toc.push(
                    '&emsp; <a href="#' + 'S' + h1_count + 'C' + h2_count + '" style="text-decoration: none;  font-size: 13px;">',
                    restOfLine + ' ...p' + cpage + '</a><br>'
                );
                h2_count += 1; h3_count = 1;
                toc_pixel += 15;
                page_pixel += 40;
                page_control_flag = -2;
                break;
            case "h3:":
                page_build.push(
                    '<h3 id="' + 'S' + h1_count + 'C' + h2_count + 'P' + h3_count + '">' + restOfLine + '</h3>'
                );
                toc.push(
                    '&emsp; &emsp; <a href="#' + 'S' + h1_count + 'C' + h2_count + 'P' + h3_count,
                    '" style="text-decoration: none; color: black; font-size: 12px; ">',
                    restOfLine + ' ...p' + cpage + '</a><br>'
                );
                h3_count += 1;
                toc_pixel += 15;
                page_pixel += 40;
                page_control_flag = -2;
                break;
            case "h4:":
                page_build.push(
                    '<h4 id="' + 'S' + h1_count + 'C' + h2_count + 'P' + h3_count + '">' + restOfLine + '</h4>'
                );
                toc.push(
                    '&emsp; &emsp; &emsp; <a href="#' + 'S' + h1_count + 'C' + h2_count + 'P' + h3_count,
                    '" style="text-decoration: none; color: black; font-size: 10px; ">',
                    restOfLine + ' ...p' + cpage + '</a><br>'
                );
                h3_count += 1;
                toc_pixel += 12;
                page_pixel += 30;
                page_control_flag = -2;
                break;
            case "h5:":
                page_build.push(
                    '<h5>' + formatStr(restOfLine) + '</h5>'
                );
                page_pixel += 25;
                page_control_flag = -2;
                break;
            case "hr:":
                page_build.push(
                    '<hr style="height: 1px; background-color: grey; border: none; margin-top: 0px; margin-bottom: 0px;">'
                );
                page_pixel += 1;
                page_control_flag ++;
                break;
            case "in:":
            case "ip:":
                page_build.push(
                    `<p style="margin-left: ${indentSingle}px;">` + formatStr(restOfLine) + '</p>'
                );
                page_pixel += (Math.ceil(line.length / 95)) * 15 + 8;
                page_control_flag ++;
                break;
            case "iq:":
                page_build.push(
                    `<p style="margin-left: ${indentDouble}px;">` + formatStr(restOfLine) + '</p>'
                );
                page_pixel += (Math.ceil(line.length / 90)) * 15 + 8;
                page_control_flag ++;
                break;
            case "ln:":
                page_build.push('<br>');
                page_pixel += (Math.ceil(line.length / 95)) * 15 + 8;
                page_control_flag ++;
                break;
            case "-- ":
                page_build.push(
                    '<div class="bullet-line">' + formatStr(restOfLine) + '</div>'
                );
                page_control_flag ++;
                page_pixel += (Math.ceil((line.length + 1) / CHARS_PER_LINE)) * LINE_PX + 4;
                if (page_control_flag >= 0 && page_pixel > MAX_PAGE_PIXEL) {page_control_flag = 999;}
                break;
            case "pb:":
                page_control_flag = 999;
                break;
            default: {
                const colWidth = hdr_chk[2] === ':' ? TABLE_COL_WIDTHS[hdr_chk.slice(0, 2)] : undefined;
                if (colWidth !== undefined) {
                    const cols = restOfLine.split('||');
                    const lastIdx = cols.length - 1;
                    const lastWidth = Math.max(0, 100 - colWidth * Math.max(0, lastIdx - 1));

                    page_build.push('<table style="border: none; border-collapse: collapse;"><tr>');
                    for (let i = 0; i < lastIdx; i++) {
                        page_build.push(
                            `<td style="width: ${colWidth}%; text-align: left; border: none">${formatStr(cols[i])}</td>`
                        );
                    }
                    page_build.push(
                        `<td style="width: ${lastWidth}%; text-align: left; border: none">${formatStr(cols[lastIdx])}</td></tr></table>`
                    );
                    page_pixel += table_height;
                    page_control_flag = 0;
                } else {
                    if (line === '') {
                        if (page_pixel > 0) {
                            page_build.push(
                                '<div style="height: 13px;"></div>'
                            );
                            page_pixel += 13;
                        }
                    }
                    else {
                        page_build.push(
                            formatStr(line) + '<br>'
                        );
                        page_control_flag ++;
                        page_pixel += (Math.ceil((line.length + 1) / CHARS_PER_LINE)) * LINE_PX;
                    }
                    if (page_control_flag >= 0 && page_pixel > MAX_PAGE_PIXEL) {page_control_flag = 999;}
                }; }
        };

        if (toc_pixel > MAX_TOC_PIXEL) {
            toc.push(
                '</div>',
                renderPageBar(arabicToRoman(curr_toc_page, true)),
                '<div class="container">'
            );
            toc_pixel = 0; curr_toc_page += 1;
        };
                
        if (page_control_flag >= 999) {
            html.push('<div class="container">');
            if (hdr_flag > 0) html.push('<p class="page-header">' + hdr_name.join(': ') + '</p>');
            html.push(
                '<div style="height: 25px;"></div>' + page_build.join('') + '</div>',
                renderPageBar(cpage)
            ); 
            page_build = [];
            page_pixel = 0;
            hdr_flag = 1;
            cpage += 1
            page_control_flag = -2;
        };
    };
    if (page_pixel > 0) {
        html.push('<div class="container">');
        if (hdr_flag > 0) html.push('<p class="page-header">' + hdr_name.join(': ') + '</p>');
        html.push(
            page_build.join('') + '</div>',
            renderPageBar(cpage)
        );
    };
    if (toc.length > 0 && toc[toc.length - 1] === '<div class="container">') {
       toc.pop();
    } else {
        toc.push(
            '</div>',
            renderPageBar(arabicToRoman(curr_toc_page, true))
        );
    };
    return toc.join('') + html.join('');
};

function arabicToRoman(num, lowercase = false) {
  if (num <= 0 || num > 3999) return ""; // Standard valid range

  const romanMap = [
    { value: 1000, numeral: "M" },
    { value: 900, numeral: "CM" },
    { value: 500, numeral: "D" },
    { value: 400, numeral: "CD" },
    { value: 100, numeral: "C" },
    { value: 90, numeral: "XC" },
    { value: 50, numeral: "L" },
    { value: 40, numeral: "XL" },
    { value: 10, numeral: "X" },
    { value: 9, numeral: "IX" },
    { value: 5, numeral: "V" },
    { value: 4, numeral: "IV" },
    { value: 1, numeral: "I" }
  ];

  let result = "";
  for (let i = 0; i < romanMap.length; i++) {
    while (num >= romanMap[i].value) {
      result += romanMap[i].numeral;
      num -= romanMap[i].value;
    }
  }

  return lowercase ? result.toLowerCase() : result;
}

const FORMAT_PAIRS = {
    m:  ['<mark>', '</mark>'],
    b:  ['<b>', '</b>'],
    b1: ['<span style="color: black; font-size: 24px; font-weight: bold;">', '</span>'],
    b2: ['<span style="color: black; font-size: 16px; font-weight: bold;">', '</span>'],
    i:  ['<i>', '</i>'],
    u:  ['<u>', '</u>'],
    he: ['<span class="hebrew" lang="he" dir="rtl">', '</span>&lrm;'],
    hl: ["<a href='", "'>link</a>"],
    g:  ['<span style="color: black; background-color: #76d598;">', '</span>'],
    rd: ['<span style="color: black; background-color: #FF8A8A;">', '</span>'],
    r:  ['<span style="float: right;">', '</span>']
};

const TAG_TOKEN_RE = /~(m|b1|b2|b|i|u|he|g|rd|r)~/g;

function formatStr(outString) {
    // Fast path: plain prose with no tilde markup needs no regex or allocation work.
    if (!outString.includes('~')) return outString;

    // Prototype-free counter map tracking how many times each ~tag~ has appeared
    // on this line (so Object.prototype keys like "toString" can't collide).
    const openCounts = Object.create(null);

    // Single pass over all remaining ~tag~ tokens (including ~r~ pairs) to swap
    // opening and closing HTML.
    outString = outString.replace(TAG_TOKEN_RE, (_, tag) => {
        const pair = FORMAT_PAIRS[tag];
        const count = openCounts[tag] || 0;
        openCounts[tag] = count + 1;

        // Even count (0, 2, ...) -> opening tag; odd count (1, 3, ...) -> closing tag.
        return pair[count % 2];
    });

    // Auto-close any paired tags left dangling (odd count), including a single
    // unpaired ~r~, so layout doesn't leak.
    for (const tag in openCounts) {
        if ((openCounts[tag] % 2) === 1) {
            outString += FORMAT_PAIRS[tag][1];
        }
    }

    return outString;
}

