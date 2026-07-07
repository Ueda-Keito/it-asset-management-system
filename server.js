const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

/* ==============================
   ヘルスチェック
============================== */

app.get("/", (req, res) => {
    res.json({
        message: "API Server is running"
    });
});


/* ==============================
   社員API
============================== */

/* 社員一覧取得 */
app.get("/employees", async (req, res) => {

    try {

        const employees =
        await prisma.employee.findMany();

        res.json(employees);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "社員取得失敗"
        });
    }
});


/* 社員登録 */
app.post("/employees", async (req, res) => {

    try {

        const {
            empNo,
            name,
            kana,
            department
        } = req.body;

        const employee =
        await prisma.employee.create({

            data: {
                empNo,
                name,
                kana,
                department
            }

        });

        res.json(employee);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "社員追加失敗"
        });
    }
});


/* 社員更新 */
app.put("/employees/:empNo", async (req, res) => {

    try {

        const { empNo } = req.params;

        const {
            name,
            kana,
            department
        } = req.body;

        const employee =
        await prisma.employee.update({

            where: {
                empNo
            },

            data: {
                name,
                kana,
                department
            }

        });

        res.json(employee);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "社員更新失敗"
        });
    }
});


/* 社員削除 */
app.delete("/employees/:empNo", async (req, res) => {

    try {

        const { empNo } = req.params;

        await prisma.employee.delete({

            where: {
                empNo
            }

        });

        res.json({
            message: "削除完了"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "社員削除失敗"
        });
    }
});


/* ==============================
   IT資産API
============================== */

/* 資産一覧取得 */
app.get("/assets", async (req, res) => {

    try {

        const assets =
        await prisma.asset.findMany();

        res.json(assets);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "資産取得失敗"
        });
    }
});


/* 資産登録 */
app.post("/assets", async (req, res) => {

    try {

        const {
            assetNo,
            assetName,
            empNo
        } = req.body;

        const asset =
        await prisma.asset.create({

            data: {
                assetNo,
                assetName,
                empNo: empNo || null,
                status:
                    empNo
                    ? "貸出中"
                    : "未割当"
            }

        });

        res.json(asset);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "資産追加失敗"
        });
    }
});


/* 資産更新 */
app.put("/assets/:assetNo", async (req, res) => {

    try {

        const { assetNo } = req.params;

        const {
            assetName,
            status
        } = req.body;

        const asset =
        await prisma.asset.update({

            where: {
                assetNo
            },

            data: {
                assetName,
                status
            }

        });

        res.json(asset);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "資産更新失敗"
        });
    }
});


/* 資産削除 */
app.delete("/assets/:assetNo", async (req, res) => {

    try {

        const { assetNo } = req.params;

        await prisma.asset.delete({

            where: {
                assetNo
            }

        });

        res.json({
            message: "削除完了"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "資産削除失敗"
        });
    }
});


/* ==============================
   貸出
============================== */

app.post("/assets/lend", async (req, res) => {

    try {

        const {
            assetNo,
            empNo
        } = req.body;

        const asset =
        await prisma.asset.update({

            where: {
                assetNo
            },

            data: {
                empNo,
                status: "貸出中"
            }

        });

        await prisma.history.create({

            data: {
                action: "貸出",
                assetNo,
                empNo
            }

        });

        res.json(asset);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "貸出失敗"
        });
    }
});


/* ==============================
   返却
============================== */

app.post("/assets/return", async (req, res) => {

    try {

        const { assetNo } = req.body;

        const asset =
        await prisma.asset.findUnique({

            where: {
                assetNo
            }

        });

        if (!asset) {

            return res.status(404).json({
                error: "資産が見つかりません"
            });
        }

        await prisma.asset.update({

            where: {
                assetNo
            },

            data: {
                empNo: null,
                status: "未割当"
            }

        });

        await prisma.history.create({

            data: {
                action: "返却",
                assetNo,
                empNo: asset.empNo
            }

        });

        res.json({
            message: "返却完了"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "返却失敗"
        });
    }
});


/* ==============================
   履歴API
============================== */

app.get("/history", async (req, res) => {

    try {

        const history =
        await prisma.history.findMany({

            orderBy: {
                createdAt: "desc"
            }

        });

        res.json(history);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "履歴取得失敗"
        });
    }
});

app.post("/history", async (req, res) => {

    try {

        const {
            assetNo,
            empNo,
            employeeName,
            action
        } = req.body;

        const result = await prisma.history.create({

            data: {
                assetNo,
                empNo,
                employeeName,
                action
            }

        });

        res.json(result);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "履歴追加失敗"
        });
    }
});


/* ==============================
   サーバー起動
============================== */

const PORT = 3000;

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );
});