
// ========================================
// SMARTCART MULTI-ITEM BILLING SYSTEM
// ========================================


// STEP 1: SELECT HTML ELEMENTS

const productForm = document.getElementById("productForm");

const productNameInput =
    document.getElementById("productName");

const priceInput =
    document.getElementById("price");

const quantityInput =
    document.getElementById("quantity");

const discountInput =
    document.getElementById("discount");

const gstInput =
    document.getElementById("gst");

const cartBody =
    document.getElementById("cartBody");

const itemCount =
    document.getElementById("itemCount");

const totalProductsDisplay =
    document.getElementById("totalProducts");

const totalQuantityDisplay =
    document.getElementById("totalQuantity");

const subtotalDisplay =
    document.getElementById("subtotal");

const discountDisplay =
    document.getElementById("discountAmount");

const afterDiscountDisplay =
    document.getElementById("afterDiscount");

const gstDisplay =
    document.getElementById("gstAmount");

const finalTotalDisplay =
    document.getElementById("finalTotal");

const message =
    document.getElementById("message");

const clearBtn =
    document.getElementById("clearBtn");

const printBtn =
    document.getElementById("printBtn");


// STEP 2: CREATE SHOPPING CART ARRAY

let cart = [];


// STEP 3: FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR"

    }).format(amount);

}


// STEP 4: CALCULATE COMBINED BILL

function calculateTotal(items, discountRate, gstRate) {

    // BREAKPOINT PRACTICE:
    // Pause here and inspect the cart array.

    // Calculate subtotal of all products.

    const subtotal = items.reduce(function(sum, item) {

        return sum + (item.price * item.quantity);

    }, 0);


    // Calculate total quantity.

    const totalQuantity = items.reduce(function(sum, item) {

        return sum + item.quantity;

    }, 0);


    // Calculate discount.

    const discountAmount =
        subtotal * (discountRate / 100);


    // Calculate amount after discount.

    const afterDiscount =
        subtotal - discountAmount;


    // Calculate GST.

    const gstAmount =
        afterDiscount * (gstRate / 100);


    // Calculate final payable amount.

    const total =
        afterDiscount + gstAmount;


    // LOGPOINT PRACTICE

    console.log("========== BILL DEBUG ==========");

    console.log("Cart Items:", items);

    console.log("Subtotal:", subtotal);

    console.log("Total Quantity:", totalQuantity);

    console.log("Discount:", discountAmount);

    console.log("After Discount:", afterDiscount);

    console.log("GST:", gstAmount);

    console.log("Final Total:", total);

    console.log("================================");


    return {

        subtotal: subtotal,

        totalQuantity: totalQuantity,

        discountAmount: discountAmount,

        afterDiscount: afterDiscount,

        gstAmount: gstAmount,

        total: total

    };

}


// STEP 5: DISPLAY MESSAGE

function showMessage(text, type) {

    message.textContent = text;

    message.className = "message " + type;

}


// STEP 6: ADD PRODUCT TO CART

productForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = productNameInput.value.trim();

    const price = Number(priceInput.value);

    const quantity = Number(quantityInput.value);


    // Validate product name.

    if (name === "") {

        showMessage("Please enter a product name.", "error");

        return;

    }


    // Validate price.

    if (
        priceInput.value === "" ||
        !Number.isFinite(price) ||
        price <= 0
    ) {

        showMessage("Enter a valid price greater than zero.", "error");

        return;

    }


    // Validate quantity.

    if (
        quantityInput.value === "" ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {

        showMessage("Enter a valid whole-number quantity.", "error");

        return;

    }


    // Create product object.

    const product = {

        id: Date.now() + Math.random(),

        name: name,

        price: price,

        quantity: quantity

    };


    // Add product to cart array.

    cart.push(product);


    console.log("Product added:", product);


    // Update cart.

    renderCart();


    // Reset form.

    productForm.reset();

    quantityInput.value = 1;

    productNameInput.focus();


    showMessage(
        name + " added to your shopping cart!",
        "success"
    );

});


// STEP 7: DISPLAY PRODUCTS IN CART

function renderCart() {

    cartBody.innerHTML = "";


    if (cart.length === 0) {

        cartBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    Your shopping cart is empty.
                </td>
            </tr>
        `;

    } else {

        cart.forEach(function(item) {

            const row = document.createElement("tr");


            // Product name.

            const nameCell = document.createElement("td");

            nameCell.textContent = item.name;


            // Price.

            const priceCell = document.createElement("td");

            priceCell.textContent =
                formatCurrency(item.price);


            // Quantity input.

            const quantityCell = document.createElement("td");

            const quantityInput = document.createElement("input");

            quantityInput.type = "number";

            quantityInput.min = "1";

            quantityInput.step = "1";

            quantityInput.value = item.quantity;

            quantityInput.className = "quantity-input";

            quantityInput.dataset.id = item.id;

            quantityInput.setAttribute(
                "aria-label",
                "Quantity for " + item.name
            );

            quantityCell.appendChild(quantityInput);


            // Item total.

            const totalCell = document.createElement("td");

            totalCell.textContent =
                formatCurrency(item.price * item.quantity);


            // Remove button.

            const actionCell = document.createElement("td");

            const removeButton = document.createElement("button");

            removeButton.textContent = "Remove";

            removeButton.className = "remove-btn";

            removeButton.dataset.id = item.id;

            actionCell.appendChild(removeButton);


            // Add cells to row.

            row.append(
                nameCell,
                priceCell,
                quantityCell,
                totalCell,
                actionCell
            );


            cartBody.appendChild(row);

        });

    }


    // Update product count.

    itemCount.textContent =
        cart.length +
        (cart.length === 1 ? " product" : " products");


    // Recalculate combined bill.

    updateBill();

}


// STEP 8: UPDATE PRODUCT QUANTITY

cartBody.addEventListener("change", function(event) {

    if (event.target.classList.contains("quantity-input")) {

        const id = Number(event.target.dataset.id);

        const newQuantity = Number(event.target.value);


        if (
            !Number.isInteger(newQuantity) ||
            newQuantity <= 0
        ) {

            showMessage(
                "Quantity must be a positive whole number.",
                "error"
            );

            renderCart();

            return;

        }


        const item = cart.find(function(product) {

            return product.id === id;

        });


        if (item) {

            item.quantity = newQuantity;

        }


        renderCart();

        showMessage("Quantity updated successfully.", "success");

    }

});


// STEP 9: REMOVE PRODUCT

cartBody.addEventListener("click", function(event) {

    if (event.target.classList.contains("remove-btn")) {

        const id = Number(event.target.dataset.id);


        cart = cart.filter(function(item) {

            return item.id !== id;

        });


        renderCart();

        showMessage("Product removed from cart.", "success");

    }

});


// STEP 10: UPDATE COMBINED BILL

function updateBill() {

    const discountRate = Number(discountInput.value);

    const gstRate = Number(gstInput.value);


    // Validate discount.

    if (
        discountInput.value === "" ||
        !Number.isFinite(discountRate) ||
        discountRate < 0 ||
        discountRate > 100
    ) {

        showMessage(
            "Discount must be between 0 and 100.",
            "error"
        );

        return;

    }


    // Validate GST.

    if (
        gstInput.value === "" ||
        !Number.isFinite(gstRate) ||
        gstRate < 0 ||
        gstRate > 100
    ) {

        showMessage(
            "GST must be between 0 and 100.",
            "error"
        );

        return;

    }


    // Call calculation function.

    const bill = calculateTotal(
        cart,
        discountRate,
        gstRate
    );


    // Update summary.

    totalProductsDisplay.textContent = cart.length;

    totalQuantityDisplay.textContent =
        bill.totalQuantity;

    subtotalDisplay.textContent =
        formatCurrency(bill.subtotal);

    discountDisplay.textContent =
        "- " + formatCurrency(bill.discountAmount);

    afterDiscountDisplay.textContent =
        formatCurrency(bill.afterDiscount);

    gstDisplay.textContent =
        formatCurrency(bill.gstAmount);

    finalTotalDisplay.textContent =
        formatCurrency(bill.total);

}


// STEP 11: UPDATE WHEN DISCOUNT OR GST CHANGES

discountInput.addEventListener("input", updateBill);

gstInput.addEventListener("input", updateBill);


// STEP 12: CLEAR CART

clearBtn.addEventListener("click", function() {

    cart = [];

    renderCart();

    showMessage("Shopping cart cleared successfully.", "success");

    console.log("Shopping cart cleared.");

});


// STEP 13: PRINT BILL

printBtn.addEventListener("click", function() {

    if (cart.length === 0) {

        showMessage(
            "Please add products before printing your bill.",
            "error"
        );

        return;

    }

    window.print();

});


// STEP 14: INITIALIZE APPLICATION

renderCart();

console.log("SmartCart is ready!");

