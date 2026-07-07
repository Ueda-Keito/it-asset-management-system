/*==============================
  API共通設定
==============================*/

const API_URL = "http://localhost:3000";


/*==============================
  共通処理
==============================*/

async function apiFetch(url, options = {}) {

    const res = await fetch(url, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });

    if (!res.ok) {

        const errorText =
            await res.text();

        throw new Error(
            errorText || "API通信エラー"
        );
    }

    return await res.json();
}


/*==============================
  社員API
==============================*/

async function getEmployees() {

    return await apiFetch(
        `${API_URL}/employees`
    );
}

async function createEmployee(employee) {

    return await apiFetch(
        `${API_URL}/employees`,
        {
            method: "POST",
            body: JSON.stringify(employee)
        }
    );
}

async function updateEmployee(
    empNo,
    employee
) {

    return await apiFetch(
        `${API_URL}/employees/${empNo}`,
        {
            method: "PUT",
            body: JSON.stringify(employee)
        }
    );
}

async function deleteEmployee(empNo) {

    return await apiFetch(
        `${API_URL}/employees/${empNo}`,
        {
            method: "DELETE"
        }
    );
}


/*==============================
  IT資産API
==============================*/

async function getAssets() {

    return await apiFetch(
        `${API_URL}/assets`
    );
}

async function createAsset(asset) {

    return await apiFetch(
        `${API_URL}/assets`,
        {
            method: "POST",
            body: JSON.stringify(asset)
        }
    );
}

async function updateAsset(
    assetNo,
    asset
) {

    return await apiFetch(
        `${API_URL}/assets/${assetNo}`,
        {
            method: "PUT",
            body: JSON.stringify(asset)
        }
    );
}

async function deleteAsset(assetNo) {

    return await apiFetch(
        `${API_URL}/assets/${assetNo}`,
        {
            method: "DELETE"
        }
    );
}


/*==============================
  貸出API
==============================*/

async function lendAsset(
    assetNo,
    empNo
) {

    return await apiFetch(
        `${API_URL}/assets/lend`,
        {
            method: "POST",
            body: JSON.stringify({
                assetNo,
                empNo
            })
        }
    );
}

async function returnAsset(assetNo) {

    return await apiFetch(
        `${API_URL}/assets/return`,
        {
            method: "POST",
            body: JSON.stringify({
                assetNo
            })
        }
    );
}


/*==============================
  履歴API
==============================*/

async function getHistory() {

    return await apiFetch(
        `${API_URL}/history`
    );
}

async function createHistory(
    history
) {

    return await apiFetch(
        `${API_URL}/history`,
        {
            method: "POST",
            body: JSON.stringify(history)
        }
    );
}


/*==============================
  グローバル公開
==============================*/

window.getEmployees =
    getEmployees;

window.createEmployee =
    createEmployee;

window.updateEmployee =
    updateEmployee;

window.deleteEmployee =
    deleteEmployee;


window.getAssets =
    getAssets;

window.createAsset =
    createAsset;

window.updateAsset =
    updateAsset;

window.deleteAsset =
    deleteAsset;


window.lendAsset =
    lendAsset;

window.returnAsset =
    returnAsset;


window.getHistory =
    getHistory;

window.createHistory =
    createHistory;