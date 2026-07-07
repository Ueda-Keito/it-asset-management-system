/*==============================
  ログインチェック
==============================*/

const isLogin = sessionStorage.getItem("isLogin");

if (isLogin !== "true") {
    location.href = "login.html";
}


/*==============================
  権限
==============================*/

const userRole = sessionStorage.getItem("role");


/*==============================
  ログアウト
==============================*/

document.getElementById("logoutBtn")?.addEventListener("click", () => {

    sessionStorage.removeItem("isLogin");
    sessionStorage.removeItem("role");

    location.href = "login.html";
});


/*==============================
  権限制御
==============================*/

function applyRoleControl() {

    if (userRole !== "admin") {

        const employeeForm =
            document.getElementById("employeeForm");

        const assetForm =
            document.getElementById("assetForm");

        if (employeeForm) {
            employeeForm.style.display = "none";
        }

        if (assetForm) {
            assetForm.style.display = "none";
        }
    }
}


/*==============================
  ダッシュボード更新
==============================*/

async function updateDashboard() {

    try {

        const employeeCountEl =
            document.getElementById("employeeCount");

        const assetCountEl =
            document.getElementById("assetCount");

        const unassignedCountEl =
            document.getElementById("unassignedCount");

        if (
            !employeeCountEl ||
            !assetCountEl ||
            !unassignedCountEl
        ) {
            return;
        }

        const employeesData = await getEmployees();
        const assetsData = await getAssets();

        employeeCountEl.textContent =
            employeesData.length;

        assetCountEl.textContent =
            assetsData.length;

        const unassigned =
            assetsData.filter(asset => !asset.empNo);

        unassignedCountEl.textContent =
            unassigned.length;

    } catch (error) {

        console.error(
            "dashboard更新失敗",
            error
        );
    }
}


/*==============================
  初期化
==============================*/

function init() {

    applyRoleControl();
    updateDashboard();
}


/*==============================
  DOMロード
==============================*/

window.addEventListener(
    "DOMContentLoaded",
    init
);