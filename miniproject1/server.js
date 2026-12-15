
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

const ordersFile = path.join(__dirname, "orders.json");
const htmlFile = path.join(__dirname, "index.html");

if (!fs.existsSync(ordersFile)) {
    fs.writeFileSync(ordersFile, "[]");
}

function readOrders() {
    return JSON.parse(fs.readFileSync(ordersFile, "utf8"));
}

function saveOrders(orders) {
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
}

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });

        req.on("error", reject);
    });
}

const server = http.createServer(async (req, res) => {

    if (req.method === "GET" && req.url === "/") {
        const html = fs.readFileSync(htmlFile);

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(html);
        return;
    }

    if (req.method === "POST" && req.url === "/bill") {
        try {
            const data = await readBody(req);

            if (!data.studentName || !data.studentName.trim()) {
                return sendJSON(res, 400, {
                    message: "Student name is required"
                });
            }

            const menu = [
                { name: "Veg biryani", price: 120, quantity: Number(data.biryani) },
                { name: "Masala dosa", price: 60, quantity: Number(data.dosa) },
                { name: "Tea", price: 15, quantity: Number(data.tea) }
            ];

            for (const item of menu) {
                if (!Number.isInteger(item.quantity) || item.quantity < 0) {
                    return sendJSON(res, 400, {
                        message: "Enter valid item quantities"
                    });
                }
            }

            const items = menu
                .filter(item => item.quantity > 0)
                .map(item => ({
                    name: item.name,
                    quantity: item.quantity,
                    amount: item.price * item.quantity
                }));

            if (items.length === 0) {
                return sendJSON(res, 400, {
                    message: "Please select at least one item"
                });
            }

            const subtotal = items.reduce(
                (sum, item) => sum + item.amount, 0
            );

            const gst = subtotal * 0.05;
            const total = subtotal + gst;

            const orders = readOrders();

            const order = {
                orderId: "ORD-" + (1001 + orders.length),
                studentName: data.studentName.trim(),
                items,
                subtotal,
                gst,
                total,
                date: new Date().toISOString()
            };

            orders.push(order);
            saveOrders(orders);

            sendJSON(res, 201, order);

        } catch (error) {
            sendJSON(res, 400, {
                message: "Invalid request data"
            });
        }

        return;
    }

    sendJSON(res, 404, {
        message: "Route not found"
    });
});

server.listen(PORT, () => {
    console.log(`Canteen Billing Server running at http://localhost:${PORT}`);
});
