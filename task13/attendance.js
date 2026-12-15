
const fs = require("fs").promises;
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function attendance() {
    try {
        let name = await new Promise(resolve => {
            rl.question("Enter student name: ", resolve);
        });

        let status = await new Promise(resolve => {
            rl.question("Enter attendance (Present/Absent): ", resolve);
        });

        let record = name + " - " + status + "\n";

        await fs.appendFile("attendance.txt", record);

        console.log("\nAttendance added successfully!");

        let data = await fs.readFile("attendance.txt", "utf8");

        console.log("\nSTUDENT ATTENDANCE REPORT");
        console.log("-------------------------");
        console.log(data);

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        rl.close();
    }
}

attendance();
