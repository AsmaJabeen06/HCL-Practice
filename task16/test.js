
async function testAPI(method, url, data = null) {
    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(
        "http://localhost:3000" + url,
        options
    );

    const result = await response.json();

    console.log(method + " " + url + ":");
    console.log(JSON.stringify(result, null, 2));
    console.log("--------------------------------");
    
    return result;
}

async function runTests() {

    // 1. Add a book
    await testAPI("POST", "/books", {
        id: "101",
        title: "Java Programming",
        author: "James Gosling"
    });

    // 2. Register a member
    await testAPI("POST", "/members", {
        id: "1",
        name: "Asma",
        email: "asma@example.com"
    });

    // 3. View all books
    await testAPI("GET", "/books");

    // 4. View all members
    await testAPI("GET", "/members");

    // 5. Borrow a book
    const borrowResult = await testAPI("POST", "/borrow", {
        memberId: "1",
        bookId: "101"
    });

    // 6. View borrowing records
    await testAPI("GET", "/borrowings");

    // 7. Check book availability
    await testAPI("GET", "/books/101");

    // 8. Return the book
    if (borrowResult.borrowing) {
        await testAPI(
            "PUT",
            "/return/" + borrowResult.borrowing.id
        );
    }

    // 9. Check book availability again
    await testAPI("GET", "/books/101");
}

runTests().catch((error) => {
    console.log("Error:", error.message);
});
