
const http = require("http");
const fs = require("fs");
const path = require("path");

// JSON file paths
const booksFile = path.join(__dirname, "books.json");
const membersFile = path.join(__dirname, "members.json");
const borrowingsFile = path.join(__dirname, "borrowings.json");

// Read JSON data
function readData(file) {
    return JSON.parse(fs.readFileSync(file, "utf8"));
}

// Save JSON data
function saveData(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Send response
function sendResponse(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

// Read request body
function readRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                resolve(data);
            } catch (error) {
                reject(error);
            }
        });

        req.on("error", reject);
    });
}

// Create HTTP server
const server = http.createServer(async (req, res) => {

    const url = new URL(req.url, "http://localhost:3000");
    const method = req.method;
    const pathname = url.pathname;

    // 1. GET - View all books
    if (method === "GET" && pathname === "/books") {
        const books = readData(booksFile);

        return sendResponse(res, 200, books);
    }

    // 2. GET - View one book
    if (method === "GET" && pathname.startsWith("/books/")) {
        const id = pathname.split("/")[2];

        const books = readData(booksFile);

        const book = books.find((b) => b.id === id);

        if (!book) {
            return sendResponse(res, 404, {
                message: "Book not found"
            });
        }

        return sendResponse(res, 200, book);
    }

    // 3. POST - Add a new book
    if (method === "POST" && pathname === "/books") {
        try {
            const newBook = await readRequestBody(req);

            if (!newBook.id || !newBook.title || !newBook.author) {
                return sendResponse(res, 400, {
                    message: "ID, title and author are required"
                });
            }

            const books = readData(booksFile);

            const existingBook = books.find(
                (book) => book.id === String(newBook.id)
            );

            if (existingBook) {
                return sendResponse(res, 409, {
                    message: "Book ID already exists"
                });
            }

            const book = {
                id: String(newBook.id),
                title: newBook.title,
                author: newBook.author,
                available: true
            };

            books.push(book);
            saveData(booksFile, books);

            return sendResponse(res, 201, {
                message: "Book added successfully",
                book: book
            });

        } catch (error) {
            return sendResponse(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // 4. PUT - Update book details
    if (method === "PUT" && pathname.startsWith("/books/")) {
        try {
            const id = pathname.split("/")[2];

            const updateData = await readRequestBody(req);
            const books = readData(booksFile);

            const index = books.findIndex(
                (book) => book.id === id
            );

            if (index === -1) {
                return sendResponse(res, 404, {
                    message: "Book not found"
                });
            }

            if (updateData.title) {
                books[index].title = updateData.title;
            }

            if (updateData.author) {
                books[index].author = updateData.author;
            }

            saveData(booksFile, books);

            return sendResponse(res, 200, {
                message: "Book updated successfully",
                book: books[index]
            });

        } catch (error) {
            return sendResponse(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // 5. DELETE - Delete a book
    if (method === "DELETE" && pathname.startsWith("/books/")) {
        const id = pathname.split("/")[2];

        const books = readData(booksFile);
        const borrowings = readData(borrowingsFile);

        const book = books.find((b) => b.id === id);

        if (!book) {
            return sendResponse(res, 404, {
                message: "Book not found"
            });
        }

        const activeBorrowing = borrowings.find(
            (record) => record.bookId === id && record.returned === false
        );

        if (activeBorrowing) {
            return sendResponse(res, 409, {
                message: "Cannot delete a borrowed book"
            });
        }

        const updatedBooks = books.filter(
            (b) => b.id !== id
        );

        saveData(booksFile, updatedBooks);

        return sendResponse(res, 200, {
            message: "Book deleted successfully"
        });
    }

    // 6. GET - View all members
    if (method === "GET" && pathname === "/members") {
        const members = readData(membersFile);

        return sendResponse(res, 200, members);
    }

    // 7. POST - Register a new member
    if (method === "POST" && pathname === "/members") {
        try {
            const newMember = await readRequestBody(req);

            if (!newMember.id || !newMember.name || !newMember.email) {
                return sendResponse(res, 400, {
                    message: "ID, name and email are required"
                });
            }

            const members = readData(membersFile);

            const existingMember = members.find(
                (member) => member.id === String(newMember.id)
            );

            if (existingMember) {
                return sendResponse(res, 409, {
                    message: "Member ID already exists"
                });
            }

            const member = {
                id: String(newMember.id),
                name: newMember.name,
                email: newMember.email
            };

            members.push(member);
            saveData(membersFile, members);

            return sendResponse(res, 201, {
                message: "Member registered successfully",
                member: member
            });

        } catch (error) {
            return sendResponse(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // 8. GET - View one member
    if (method === "GET" && pathname.startsWith("/members/")) {
        const id = pathname.split("/")[2];

        const members = readData(membersFile);

        const member = members.find(
            (m) => m.id === id
        );

        if (!member) {
            return sendResponse(res, 404, {
                message: "Member not found"
            });
        }

        return sendResponse(res, 200, member);
    }

    // 9. POST - Borrow a book
    if (method === "POST" && pathname === "/borrow") {
        try {
            const data = await readRequestBody(req);

            if (!data.memberId || !data.bookId) {
                return sendResponse(res, 400, {
                    message: "Member ID and Book ID are required"
                });
            }

            const members = readData(membersFile);
            const books = readData(booksFile);
            const borrowings = readData(borrowingsFile);

            const member = members.find(
                (m) => m.id === String(data.memberId)
            );

            if (!member) {
                return sendResponse(res, 404, {
                    message: "Member not found"
                });
            }

            const book = books.find(
                (b) => b.id === String(data.bookId)
            );

            if (!book) {
                return sendResponse(res, 404, {
                    message: "Book not found"
                });
            }

            if (!book.available) {
                return sendResponse(res, 409, {
                    message: "Book is not available"
                });
            }

            const nextId = borrowings.length === 0
                ? 1
                : Math.max(...borrowings.map((b) => Number(b.id))) + 1;

            const borrowing = {
                id: String(nextId),
                memberId: member.id,
                bookId: book.id,
                returned: false
            };

            borrowings.push(borrowing);
            book.available = false;

            saveData(borrowingsFile, borrowings);
            saveData(booksFile, books);

            return sendResponse(res, 201, {
                message: "Book borrowed successfully",
                borrowing: borrowing
            });

        } catch (error) {
            return sendResponse(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // 10. PUT - Return a borrowed book
    if (method === "PUT" && pathname.startsWith("/return/")) {
        const id = pathname.split("/")[2];

        const borrowings = readData(borrowingsFile);
        const books = readData(booksFile);

        const borrowing = borrowings.find(
            (b) => b.id === id
        );

        if (!borrowing) {
            return sendResponse(res, 404, {
                message: "Borrowing record not found"
            });
        }

        if (borrowing.returned) {
            return sendResponse(res, 409, {
                message: "Book has already been returned"
            });
        }

        borrowing.returned = true;

        const book = books.find(
            (b) => b.id === borrowing.bookId
        );

        if (book) {
            book.available = true;
        }

        saveData(borrowingsFile, borrowings);
        saveData(booksFile, books);

        return sendResponse(res, 200, {
            message: "Book returned successfully",
            borrowing: borrowing
        });
    }

    // 11. GET - View all borrowing records
    if (method === "GET" && pathname === "/borrowings") {
        const borrowings = readData(borrowingsFile);

        return sendResponse(res, 200, borrowings);
    }

    // 12. Route not found
    return sendResponse(res, 404, {
        message: "Route not found",
        requestedURL: pathname,
        requestedMethod: method
    });

});

// Start server
server.listen(3000, () => {
    console.log("Library Management API running on port 3000");
});
