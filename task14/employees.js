
const fs = require("fs");

const fileName = "employees.json";

// Read employee data
function readEmployees() {
    try {
        let data = fs.readFileSync(fileName, "utf8");
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Add employee
function addEmployee() {
    const readline = require("readline");

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.question("Enter Employee ID: ", (id) => {
        rl.question("Enter Employee Name: ", (name) => {
            rl.question("Enter Employee Department: ", (department) => {

                let employees = readEmployees();

                // Check duplicate employee ID
                let exists = employees.some(emp => emp.id === id.trim());

                if (exists) {
                    console.log("\nEmployee ID already exists!");
                } else {
                    let employee = {
                        id: id.trim(),
                        name: name.trim(),
                        department: department.trim()
                    };

                    employees.push(employee);

                    fs.writeFileSync(
                        fileName,
                        JSON.stringify(employees, null, 4)
                    );

                    console.log("\nEmployee added successfully!");
                }

                rl.close();
            });
        });
    });
}

// List employees
function listEmployees() {
    let employees = readEmployees();

    if (employees.length === 0) {
        console.log("\nNo employees found.");
        return;
    }

    console.log("\n===== EMPLOYEE LIST =====");

    employees.forEach((emp, index) => {
        console.log("\nEmployee " + (index + 1));
        console.log("ID         : " + emp.id);
        console.log("Name       : " + emp.name);
        console.log("Department : " + emp.department);
    });
}

// Command-line options
let command = process.argv[2];

if (command === "add") {
    addEmployee();
} else if (command === "list") {
    listEmployees();
} else {
    console.log("Invalid command!");
    console.log("Use: node employees.js add");
    console.log("Use: node employees.js list");
}
