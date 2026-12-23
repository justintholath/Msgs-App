async function main_menu() {
    const url = new URL('Sub/list.txt', 'https://justintholath.github.io/Msgs-App/');
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`); 
    const text = await res.text();

    const lines = (text + "\n").split('\n');
    let html = '<div class="container">';
    html += 'Table of Contents <br>';

    for (let line_i = 0; line_i < (lines.length - 1); line_i++) {
        const line = lines[line_i]; // The current line
        html += '<span onclick="GoToChapter(' + "'" + '/sub/' + line + 'list.txt' + "'"
        html += ')" style="cursor: pointer; color: blue; text-decoration: none; font-size: 16px;">' + line + '</span><br>';
    };

    html += '</div>';
    htmlOutput.innerHTML = html;
    alert(html);
}

function GoToChapter(inVal) {
    alert(inVal)
};


