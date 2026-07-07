/*==============================
  初期化
==============================*/

window.addEventListener("DOMContentLoaded", loadHistory);

/*==============================
日時取得
==============================*/

function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleString("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}


/*==============================
  履歴取得・表示
==============================*/

async function loadHistory() {
    try {
        const history = await getHistory();

        const table = document.getElementById("historyTable");
        table.innerHTML = "";

        history.forEach(h => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${formatDate(h.createdAt)}</td>
                <td>${h.assetNo ?? ""}</td>
                <td>${h.empNo ?? ""}</td>
                <td>${h.employeeName ?? ""}</td>
                <td>${h.action}</td>
            `;

            table.appendChild(row);
        });

    } catch (e) {
        console.error("履歴取得エラー:", e);
    }
}