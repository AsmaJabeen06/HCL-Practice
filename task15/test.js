
async function testAPI() {

    // GET - View one employee
    let response = await fetch("http://localhost:3000/employees/101");
    console.log("GET ONE:", await response.text());

    // PUT - Update employee
    response = await fetch("http://localhost:3000/employees/101", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: "Asma Jabeen",
            department: "Cyber Security"
        })
    });

    console.log("UPDATE:", await response.text());

    // GET - View updated employee list
    response = await fetch("http://localhost:3000/employees");
    console.log("UPDATED LIST:", await response.text());

    // DELETE - Delete employee
    response = await fetch("http://localhost:3000/employees/101", {
        method: "DELETE"
    });

    console.log("DELETE:", await response.text());

    // GET - Check final employee list
    response = await fetch("http://localhost:3000/employees");
    console.log("FINAL LIST:", await response.text());
}

testAPI();
