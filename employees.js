/*==============================
  権限取得
==============================*/

const role = sessionStorage.getItem("role");


/*==============================
  データ管理
==============================*/

let employees = [];
let filteredEmployees = [];

let currentPage = 1;
const rowsPerPage = 5;


/*==============================
  API取得
==============================*/

async function loadEmployees() {

    try {
        employees = await getEmployees();
        filteredEmployees = [...employees];

    } catch (error) {
        console.error("社員取得失敗", error);
    }
}


/*==============================
  初期化
==============================*/

async function init() {

    await loadEmployees();

    renderEmployees();
    updateEmployeeResultCount();

    document.getElementById("resultCount").style.display = "none";
}

init();


/*==============================
  描画
==============================*/

function renderEmployees() {

    const table = document.getElementById("employeeTable");
    table.innerHTML = "";

    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;

    const pageEmployees = filteredEmployees.slice(start, end);

    pageEmployees.forEach((employee, index) => {

        const realIndex = start + index;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${employee.empNo}</td>
            <td>${employee.name}</td>
            <td>${employee.kana}</td>
            <td>${employee.department}</td>

            <td>
                <button class="detailBtn" data-empno="${employee.empNo}">
                    詳細
                </button>

                ${role === "admin" ? `
                    <button class="editBtn" data-index="${realIndex}">
                        編集
                    </button>

                    <button class="deleteBtn" data-index="${realIndex}">
                        削除
                    </button>
                ` : ""}
            </td>
        `;

        table.appendChild(row);
    });

    attachDetailEvents();
    attachEditEvents();
    attachDeleteEvents();
    updatePagination();
}


/*==============================
  ページ表示
==============================*/

function updatePagination() {

    const pageInfo = document.getElementById("pageInfo");
    if (!pageInfo) return;

    const totalPages = Math.max(
        1,
        Math.ceil(filteredEmployees.length / rowsPerPage)
    );

    pageInfo.textContent = `${currentPage} / ${totalPages}`;
}


/*==============================
  前へ / 次へ
==============================*/

document.getElementById("prevPageBtn")?.addEventListener("click", () => {

    if (currentPage > 1) {
        currentPage--;
        renderEmployees();
    }
});

document.getElementById("nextPageBtn")?.addEventListener("click", () => {

    const totalPages = Math.ceil(filteredEmployees.length / rowsPerPage);

    if (currentPage < totalPages) {
        currentPage++;
        renderEmployees();
    }
});


/*==============================
  登録
==============================*/

const addBtn = document.getElementById("addEmployeeBtn");

addBtn?.addEventListener("click", async () => {

    const empNo = document.getElementById("empNo").value.trim();
    const name = document.getElementById("empName").value.trim();
    const kana = document.getElementById("kana").value.trim();
    const department = document.getElementById("department").value.trim();

    if (!empNo || !name || !kana || !department) {
        alert("全て入力してください");
        return;
    }

    try {

        await createEmployee({
        empNo,
        name,
        kana,
        department
        });

    }
    catch(error){

        alert("登録に失敗しました");

        console.error(error);

    return;
    }

    await loadEmployees();

    filteredEmployees = [...employees];

    currentPage = Math.ceil(filteredEmployees.length / rowsPerPage);

    renderEmployees();
    updateEmployeeResultCount();

    // クリア
    document.getElementById("empNo").value = "";
    document.getElementById("empName").value = "";
    document.getElementById("kana").value = "";
    document.getElementById("department").value = "";

    document.getElementById("empNo").focus();
});




/*==============================
  検索
==============================*/

document.getElementById("searchBtn")?.addEventListener("click", () => {

    const keyword = document.getElementById("searchInput").value;

    filteredEmployees = employees.filter(e =>
        e.empNo.includes(keyword) ||
        e.name.includes(keyword) ||
        e.kana.includes(keyword) ||
        e.department.includes(keyword)
    );

    currentPage = 1;

    renderEmployees();
    updateEmployeeResultCount();
});

document.getElementById("resetBtn")?.addEventListener("click", () => {

    filteredEmployees = [...employees];
    currentPage = 1;

    renderEmployees();
    updateEmployeeResultCount();
});


/* Enter検索 */
document.getElementById("searchInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("searchBtn").click();
    }
});


/*==============================
  件数表示
==============================*/

function updateEmployeeResultCount() {

    const el = document.getElementById("resultCount");
    if (!el) return;

    el.style.display = "block";
    el.textContent = `検索結果：${filteredEmployees.length}件`;
}


/*==============================
  ソート
==============================*/

function sort(compareFn) {
    filteredEmployees.sort(compareFn);
    currentPage = 1;
    renderEmployees();
}

document.getElementById("sortEmpNoBtn")?.addEventListener("click", () => {
    sort((a, b) => Number(a.empNo) - Number(b.empNo));
});

document.getElementById("sortNameBtn")?.addEventListener("click", () => {
    sort((a, b) => a.kana.localeCompare(b.kana, "ja"));
});

document.getElementById("sortDepartmentBtn")?.addEventListener("click", () => {
    sort((a, b) => a.department.localeCompare(b.department, "ja"));
});


/*==============================
  編集（API）
==============================*/

function attachEditEvents() {

    document.querySelectorAll(".editBtn").forEach(btn => {

        btn.addEventListener("click", async () => {

            const index = Number(btn.dataset.index);
            const employee = filteredEmployees[index];

            const newName = prompt("氏名", employee.name);
            const newKana = prompt("フリガナ", employee.kana);
            const newDept = prompt("部署", employee.department);

            if (!newName || !newKana || !newDept) return;

            await updateEmployee(employee.empNo, {
                name: newName,
                kana: newKana,
                department: newDept
            });

            await loadEmployees();

            filteredEmployees = [...employees];

            renderEmployees();
            updateEmployeeResultCount();
        });
    });
}


/*==============================
  削除（API）
==============================*/

function attachDeleteEvents() {

    document.querySelectorAll(".deleteBtn").forEach(btn => {

        btn.addEventListener("click", async () => {

            const index = Number(btn.dataset.index);
            const employee = filteredEmployees[index];

            if (!confirm("削除しますか？")) return;

            await deleteEmployee(employee.empNo);

            await loadEmployees();

            filteredEmployees = [...employees];

            currentPage = 1;

            renderEmployees();
            updateEmployeeResultCount();
        });
    });
}


/*==============================
  詳細
==============================*/

function attachDetailEvents() {

    document.querySelectorAll(".detailBtn").forEach(btn => {

        btn.addEventListener("click", () => {

            const empNo = btn.dataset.empno;
            location.href = `employee-detail.html?empNo=${empNo}`;
        });
    });
}


/*==============================
  CSV出力
==============================*/

document.getElementById("exportEmployeeBtn")?.addEventListener("click", () => {

    let csv = "社員番号,氏名,フリガナ,部署\n";

    employees.forEach(e => {
        csv += [e.empNo, e.name, e.kana, e.department].join(",") + "\n";
    });

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "employees.csv";
    a.click();

    URL.revokeObjectURL(url);
});


/*==============================
  Excel出力
==============================*/

document.getElementById("exportEmployeeExcelBtn")?.addEventListener("click", () => {

    const data = employees.map(e => ({
        社員番号: e.empNo,
        氏名: e.name,
        フリガナ: e.kana,
        部署: e.department
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "社員一覧");

    XLSX.writeFile(wb, "employees.xlsx");
});