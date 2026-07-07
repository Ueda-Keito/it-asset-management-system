/*==============================
  権限
==============================*/
const assetRole = sessionStorage.getItem("role");

/*==============================
  データ管理
==============================*/

let filteredAssets = [];

let assetCurrentPage = 1;
const assetRowsPerPage = 5;



/*==============================
  初期化
==============================*/
async function init() {

    await loadEmployees();
    await loadAssets();

    filteredAssets = [...assets];
    assetCurrentPage = 1;

    renderAssets();
    updateAssetResultCount();
    updateAssetPagination();

    document.getElementById("assetResultCount").style.display = "none";

    if (typeof updateDashboard === "function") {
        updateDashboard();
    }
}

window.addEventListener("DOMContentLoaded", init);

/*==============================
  データ取得
==============================*/
async function loadAssets() {
    try {
        assets = await getAssets();
    } catch (e) {
        console.error("資産取得失敗", e);
    }
}

async function loadEmployees() {
    try {
        employees = await getEmployees();
    } catch (e) {
        console.error("社員取得失敗", e);
    }
}

/*==============================
  表示
==============================*/
function renderAssets() {

    const table = document.getElementById("assetTable");
    table.innerHTML = "";

    const start = (assetCurrentPage - 1) * assetRowsPerPage;
    const end = start + assetRowsPerPage;

    const pageAssets = filteredAssets.slice(start, end);

    pageAssets.forEach((asset, index) => {

        const employee = employees.find(e => e.empNo === asset.empNo);
        const employeeName = employee ? employee.name : "未登録";
        const employeeNo = employee ? employee.empNo : "-";

        const row = document.createElement("tr");

       row.innerHTML = `
        <td>${asset.assetNo}</td>
        <td>${asset.assetName}</td>
        <td>${employeeNo}</td>
        <td>${employeeName}</td>
        <td>${asset.status}</td>
        <td>
            ${assetRole === "admin" ? `
                <button class="assetEditBtn" data-index="${index}">編集</button>
                <button class="assetDeleteBtn" data-index="${index}">削除</button>
                <button class="assetLendBtn" data-index="${index}">貸出</button>
                <button class="assetReturnBtn" data-index="${index}">返却</button>
            ` : ""}
        </td>
    `;

        table.appendChild(row);
    });

    if (assetRole === "admin") {
        attachAssetEditEvents();
        attachAssetDeleteEvents();
    }

    updateAssetPagination();
}

/*==============================
  編集（重要修正）
==============================*/

async function attachAssetEditEvents() {

    document.querySelectorAll(".assetEditBtn").forEach(btn => {

        btn.addEventListener("click", async () => {

            const index = Number(btn.dataset.index);
            const asset = filteredAssets[index];

            const newName = prompt("機器名", asset.assetName);
            const newStatus = prompt("状態", asset.status);

            if (!newName || !newStatus) return;

            const oldStatus = asset.status;

            await updateAsset(asset.assetNo, {
                assetName: newName,
                status: newStatus,
                empNo: asset.empNo
            });

            

            await loadAssets();
            filteredAssets = [...assets];

            renderAssets();

            if (typeof updateDashboard === "function") {
                updateDashboard();
            }
        });
    });
}

/*==============================
  削除
==============================*/
function attachAssetDeleteEvents() {

    document.querySelectorAll(".assetDeleteBtn").forEach(btn => {

        btn.addEventListener("click", async () => {

            const index = Number(btn.dataset.index);
            const ok = confirm("削除しますか？");
            if (!ok) return;

            const asset = filteredAssets[index];

            await deleteAsset(asset.assetNo);

            await loadAssets();
            filteredAssets = [...assets];

            renderAssets();

            if (typeof updateDashboard === "function") {
                updateDashboard();
            }
        });
    });
}

/*==============================
  登録
==============================*/
const addAssetBtn = document.getElementById("addAssetBtn");

addAssetBtn?.addEventListener("click", async () => {

    const assetNo = document.getElementById("assetNo").value.trim();
    const assetName = document.getElementById("assetName").value.trim();
    const empNo = document.getElementById("assetEmpNo").value.trim();

    if (!assetNo || !assetName || !empNo) {
        alert("全て入力してください");
        return;
    }

    const employee = employees.find(e => e.empNo === empNo);
    if (!employee) {
        alert("存在しない社員番号です");
        return;
    }

    await createAsset({
        assetNo,
        assetName,
        empNo
    });

    await createHistory({
        assetNo,
        empNo,
        employeeName: employee.name,
        action: "登録"
    });

    await loadAssets();
    filteredAssets = [...assets];
    assetCurrentPage = 1;

    renderAssets();
    updateAssetPagination();

    document.getElementById("assetNo").value = "";
    document.getElementById("assetName").value = "";
    document.getElementById("assetEmpNo").value = "";

    if (typeof updateDashboard === "function") {
        updateDashboard();
    }
});



/*==============================
  検索・ソート・ページング（そのまま）
==============================*/
function sortAssets(fn) {
    filteredAssets.sort(fn);
    assetCurrentPage = 1;
    renderAssets();
}

function updateAssetResultCount() {
    const el = document.getElementById("assetResultCount");
    if (!el) return;

    el.style.display = "block";
    el.textContent = `検索結果：${filteredAssets.length}件`;
}

function updateAssetPagination() {
    const pageInfo = document.getElementById("assetPageInfo");
    if (!pageInfo) return;

    const totalPages = Math.max(1,
        Math.ceil(filteredAssets.length / assetRowsPerPage)
    );

    pageInfo.textContent = `${assetCurrentPage} / ${totalPages}`;
}

/*==============================
  資産検索
==============================*/

document.getElementById("assetSearchBtn")?.addEventListener("click", () => {

    const keyword =
        document.getElementById("assetSearchInput")
        .value
        .trim();

    filteredAssets = assets.filter(asset => {

        const employee =
            employees.find(
                e => e.empNo === asset.empNo
            );

        const employeeName =
            employee?.name ?? "";

        return (
            asset.assetNo.includes(keyword) ||
            asset.assetName.includes(keyword) ||
            (asset.empNo ?? "").includes(keyword) ||
            employeeName.includes(keyword) ||
            asset.status.includes(keyword)
        );
    });

    assetCurrentPage = 1;

    renderAssets();
    updateAssetResultCount();
});


/*==============================
  全件表示
==============================*/

document.getElementById("assetResetBtn")?.addEventListener("click", () => {

    filteredAssets = [...assets];

    assetCurrentPage = 1;

    renderAssets();
    updateAssetResultCount();
});


/*==============================
  Enter検索
==============================*/

document.getElementById("assetSearchInput")
?.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        e.preventDefault();

        document
            .getElementById("assetSearchBtn")
            .click();
    }
});


/*==============================
  ソート
==============================*/

document.getElementById("sortAssetNoBtn")
?.addEventListener("click", () => {

    sortAssets((a, b) =>
        a.assetNo.localeCompare(b.assetNo)
    );
});


document.getElementById("sortAssetNameBtn")
?.addEventListener("click", () => {

    sortAssets((a, b) =>
        a.assetName.localeCompare(b.assetName, "ja")
    );
});


document.getElementById("sortAssetEmpNoBtn")
?.addEventListener("click", () => {

    sortAssets((a, b) =>
        (a.empNo ?? "").localeCompare(b.empNo ?? "")
    );
});


document.getElementById("sortAssetEmpKanaBtn")
?.addEventListener("click", () => {

    sortAssets((a, b) => {

        const empA =
            employees.find(
                e => e.empNo === a.empNo
            );

        const empB =
            employees.find(
                e => e.empNo === b.empNo
            );

        return (
            (empA?.kana ?? "")
            .localeCompare(
                empB?.kana ?? "",
                "ja"
            )
        );
    });
});


document.getElementById("sortAssetStatusBtn")
?.addEventListener("click", () => {

    sortAssets((a, b) =>
        a.status.localeCompare(b.status, "ja")
    );
});


/*==============================
  ページ送り
==============================*/

document.getElementById("assetPrevPageBtn")
?.addEventListener("click", () => {

    if (assetCurrentPage > 1) {

        assetCurrentPage--;

        renderAssets();
    }
});


document.getElementById("assetNextPageBtn")
?.addEventListener("click", () => {

    const totalPages =
        Math.ceil(
            filteredAssets.length /
            assetRowsPerPage
        );

    if (assetCurrentPage < totalPages) {

        assetCurrentPage++;

        renderAssets();
    }
});


/*==============================
  CSV出力
==============================*/

document.getElementById("exportAssetBtn")
?.addEventListener("click", () => {

    let csv =
        "管理番号,機器名,社員番号,状態\n";

    assets.forEach(asset => {

        csv += [
            asset.assetNo,
            asset.assetName,
            asset.empNo ?? "",
            asset.status
        ].join(",") + "\n";
    });

    const blob = new Blob(
        ["\uFEFF" + csv],
        {
            type:
            "text/csv;charset=utf-8;"
        }
    );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download = "assets.csv";
    a.click();

    URL.revokeObjectURL(url);
});


/*==============================
  Excel出力
==============================*/

document.getElementById("exportAssetExcelBtn")
?.addEventListener("click", () => {

    const data = assets.map(asset => ({

        管理番号: asset.assetNo,
        機器名: asset.assetName,
        社員番号: asset.empNo ?? "",
        状態: asset.status

    }));

    const ws =
        XLSX.utils.json_to_sheet(data);

    const wb =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        wb,
        ws,
        "IT資産一覧"
    );

    XLSX.writeFile(
        wb,
        "assets.xlsx"
    );
});

/*==============================
  貸借ボタン
==============================*/

document.getElementById("assetTable")?.addEventListener("click", async (e) => {

    /*==============================
      貸出
    ==============================*/
    const lendBtn = e.target.closest(".assetLendBtn");

    if (lendBtn) {

        const index = Number(lendBtn.dataset.index);
        const asset = filteredAssets[index];

        const empNo = prompt("貸出する社員番号を入力");

        if (!empNo) return;

        try {

            await lendAsset(asset.assetNo, empNo);

            await createHistory({
                assetNo: asset.assetNo,
                empNo,
                employeeName: employees.find(e => e.empNo === empNo)?.name ?? "",
                action: "貸出"
            });

            await loadAssets();
            filteredAssets = [...assets];
            renderAssets();

            if (typeof updateDashboard === "function") {
                updateDashboard();
            }

        } catch (err) {
            console.error("貸出失敗", err);
        }
    }

    /*==============================
      返却
    ==============================*/
    const returnBtn = e.target.closest(".assetReturnBtn");

    if (returnBtn) {

        const index = Number(returnBtn.dataset.index);
        const asset = filteredAssets[index];

        try {

            await returnAsset(asset.assetNo);

            await createHistory({
                assetNo: asset.assetNo,
                empNo: asset.empNo,
                employeeName: employees.find(e => e.empNo === asset.empNo)?.name ?? "",
                action: "返却"
            });

            await loadAssets();
            filteredAssets = [...assets];
            renderAssets();

            if (typeof updateDashboard === "function") {
                updateDashboard();
            }

        } catch (err) {
            console.error("返却失敗", err);
        }
    }
});