const express = require("express");
const XLSX = require("xlsx");
const path = require("path");

const app = express();
app.use(express.json());

app.post("/check-stock", (req, res) => {
    try {
        const bookCode = String(req.body.book_code).trim();

        // File path safe
        const filePath = path.join(__dirname, "product_export.csv");

        const workbook = XLSX.readFile(filePath);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(sheet);

        // DEBUG (IMPORTANT)
        console.log("Incoming:", bookCode);
        console.log("First Row:", data[0]);

        // Flexible matching (important)
        const product = data.find(item => {
            const code =
                item["book code"] ||
                item["Book Code"] ||
                item["book_code"] ||
                item["code"];

            return String(code).trim() === bookCode;
        });

        if (!product) {
            return res.json({
                availability: "out_of_stock",
                stock: 0,
                link: ""
            });
        }

        const stock = Number(product["stock"] || 0);
        const link = product["product url"] || "";

        if (stock > 50) {
            return res.json({
                availability: "in_stock",
                stock: stock,
                link: link
            });
        } else {
            return res.json({
                availability: "out_of_stock",
                stock: stock,
                link: ""
            });
        }

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Server error" });
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});