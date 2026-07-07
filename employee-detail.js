
/*==============================
  API設定
==============================*/

const API_URL = "http://localhost:3000";


/*==============================
  URL取得
==============================*/

const params = new URLSearchParams(location.search);
const empNo = params.get("empNo");


/*==============================
  初期処理
==============================*/

async function init() {

    try {

        const [empRes, assetRes] = await Promise.all([
            fetch(`${API_URL}/employees`),
            fetch(`${API_URL}/assets`)
        ]);

        const employees = await empRes.json();
        const assets = await assetRes.json();


        /*==============================
          社員取得
        ==============================*/

        const employee = employees.find(emp => emp.empNo === empNo);

        if (!employee) {
            document.getElementById("employeeInfo").innerHTML =
                "<p>社員が見つかりません</p>";
            return;
        }


        /*==============================
          社員情報表示
        ==============================*/

        document.getElementById("employeeInfo").innerHTML = `
            <p>社員番号：${employee.empNo}</p>
            <p>氏名：${employee.name}</p>
            <p>部署：${employee.department}</p>
        `;


        /*==============================
          IT資産表示
        ==============================*/

        const employeeAssets = assets.filter(
            asset => asset.empNo === empNo
        );

        const assetList = document.getElementById("assetList");
        assetList.innerHTML = "";

        employeeAssets.forEach(asset => {

            const li = document.createElement("li");

            li.textContent =
                `管理番号:${asset.assetNo} / 機器:${asset.assetName} / 状態:${asset.status}`;

            assetList.appendChild(li);
        });

    } catch (error) {

        console.error(error);

        document.getElementById("employeeInfo").innerHTML =
            "<p>データ取得に失敗しました</p>";
    }
}


/*==============================
  実行
==============================*/

init();