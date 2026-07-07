class KeyControl {
    constructor() {
        this.map = new Map();
        this.init();
    }

    init() {
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Enter") return;

            const active = document.activeElement;
            if (!active || !active.id) return;

            const handler = this.map.get(active.id);
            if (!handler) return;

            event.preventDefault();
            handler();
        });
    }

    register(id, handler) {
        this.map.set(id, handler);
    }
}

/*==============================
  インスタンス生成
==============================*/
const keyControl = new KeyControl();

/*==============================
  資産登録
==============================*/
keyControl.register("assetNo", () => {
    document.getElementById("assetName")?.focus();
});

keyControl.register("assetName", () => {
    document.getElementById("assetEmpNo")?.focus();
});

keyControl.register("assetEmpNo", () => {
    document.getElementById("addAssetBtn")?.click();
});

/*==============================
  社員登録
==============================*/
keyControl.register("empNo", () => {
    document.getElementById("empName")?.focus();
});

keyControl.register("empName", () => {
    document.getElementById("kana")?.focus();
});

keyControl.register("kana", () => {
    document.getElementById("department")?.focus();
});

keyControl.register("department", () => {
    document.getElementById("addEmployeeBtn")?.click();
});

/*==============================
  検索
==============================*/
keyControl.register("searchInput", () => {
    document.getElementById("searchBtn")?.click();
});

keyControl.register("assetSearchInput", () => {
    document.getElementById("assetSearchBtn")?.click();
});