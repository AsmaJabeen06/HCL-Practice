
const http = require("http");
const fs = require("fs");

const fileName = "employees.json";

// Read employee data
function getEmployees() {
    try {
        return JSON.parse(fs.readFileSync(fileName, "utf8"));
    } catch (error) {
        return [];
    }
}

// Save employee data
function saveEmployees(data) {
    fs.writeFileSync(fileName, JSON.stringify(data, null, 4));
}

// Create server
const server = http.createServer((req, res) => {

    console.log(req.method, req.url);

    let employees = getEmployees();

    // GET - View all employees
    if (req.method === "GET" && req.url === "/employees") {

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(employees));
    }

    // POST - Add employee
    else if (req.method === "POST" && req.url === "/employees") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                let employee = JSON.parse(body);

                if (!employee.id || !employee.name || !employee.department) {
                    res.writeHead(400);
                    return res.end("All employee details are required");
                }

                employee.id = String(employee.id);

                if (employees.some(emp => emp.id === employee.id)) {
                    res.writeHead(409);
                    return res.end("Employee already exists");
                }

                employees.push(employee);
                saveEmployees(employees);

                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    message: "Employee added successfully",
                    employee: employee
                }));

            } catch (error) {
                res.writeHead(400);
                res.end("Invalid JSON");
            }
        });
    }

    // GET - View one employee
    else if (req.method === "GET" && req.url.startsWith("/employees/")) {

        let id = req.url.split("/")[2];
        let employee = employees.find(emp => emp.id === id);

        res.writeHead(employee ? 200 : 404, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify(employee || { message: "Employee not found" }));
    }

    // PUT - Update employee
    else if (req.method === "PUT" && req.url.startsWith("/employees/")) {

        let id = req.url.split("/")[2];
        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            try {
                let updated = JSON.parse(body);
                let index = employees.findIndex(emp => emp.id === id);

                if (index === -1) {
                    res.writeHead(404);
                    return res.end("Employee not found");
                }

                employees[index] = {
                    ...employees[index],
                    ...updated,
                    id: id
                };

                saveEmployees(employees);

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(employees[index]));

            } catch (error) {
                res.writeHead(400);
                res.end("Invalid JSON");
            }
        });
    }

    // DELETE - Delete employee
    else if (req.method === "DELETE" && req.url.startsWith("/employees/")) {

        let id = req.url.split("/")[2];
        let updated = employees.filter(emp => emp.id !== id);

        if (updated.length === employees.length) {
            res.writeHead(404);
            return res.end("Employee not found");
        }

        saveEmployees(updated);

        res.writeHead(200);
        res.end("Employee deleted successfully");
    }

    // Invalid route
    else {
        res.writeHead(404);
        res.end("Route not found");
    }
});

// Start server
server.listen(3000, () => {
    console.log("Employee API running at http://localhost:3000");
});
