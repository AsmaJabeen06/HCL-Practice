
// ========================================
// SMARTCART SHOPPING BILL CALCULATOR
// ========================================


// STEP 1: SELECT HTML ELEMENTS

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


const displayProduct =
    document.getElementById("displayProduct");

const displayPrice =
    document.getElementById("displayPrice");

const displayQuantity =
    document.getElementById("displayQuantity");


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

const resetBtn =
    document.getElementById("resetBtn");


// ========================================
// STEP 2: FORMAT CURRENCY
// ========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR"

    }).format(amount);

}


// ========================================
// STEP 3: CALCULATE SHOPPING BILL
// ========================================

function calculateTotal(
    price,
    quantity,
    discountRate,
    gstRate
) {

    // BREAKPOINT PRACTICE:
    // Set a breakpoint on the next line.

    const subtotal = price * quantity;


    // Calculate discount amount.

    const discountAmount =
        subtotal * (discountRate / 100);


    // Calculate amount after discount.

    const afterDiscount =
        subtotal - discountAmount;


    // Calculate GST.

    const gstAmount =
        afterDiscount * (gstRate / 100);


    // Calculate final amount.

    const total =
        afterDiscount + gstAmount;


    // DEBUGGING OUTPUT
    // You can also add a Logpoint to this function.

    console.log("========== SHOPPING BILL ==========");

    console.log("Price:", price);

    console.log("Quantity:", quantity);

    console.log("Subtotal:", subtotal);

    console.log("Discount:", discountAmount);

    console.log("After Discount:", afterDiscount);

    console.log("GST:", gstAmount);

    console.log("Final Total:", total);

    console.log("===================================");


    // Return all values.

    return {

        subtotal: subtotal,

        discountAmount: discountAmount,

        afterDiscount: afterDiscount,

        gstAmount: gstAmount,

        total: total

    };

}


// ========================================
// STEP 4: DISPLAY ERROR MESSAGE
// ========================================

function showError(errorMessage) {

    message.textContent = errorMessage;

    message.className = "message error";


    // Clear previous bill information.

    displayProduct.textContent =
        "No product selected";

    displayPrice.textContent = "₹0.00";

    displayQuantity.textContent = "0";

    subtotalDisplay.textContent = "₹0.00";

    discountDisplay.textContent = "- ₹0.00";

    afterDiscountDisplay.textContent = "₹0.00";

    gstDisplay.textContent = "₹0.00";

    finalTotalDisplay.textContent = "₹0.00";

}


// ========================================
// STEP 5: UPDATE BILL
// ========================================

function updateBill() {

    // Read values from input fields.

    const productName =
        productNameInput.value.trim();

    const price =
        Number(priceInput.value);

    const quantity =
        Number(quantityInput.value);

    const discountRate =
        Number(discountInput.value);

    const gstRate =
        Number(gstInput.value);


    // VALIDATION 1: Product name.

    if (productName === "") {

        showError("Please enter a product name.");

        return;

    }


    // VALIDATION 2: Price.

    if (
        priceInput.value === "" ||
        !Number.isFinite(price) ||
        price <= 0
    ) {

        showError("Please enter a valid price greater than zero.");

        return;

    }


    // VALIDATION 3: Quantity.

    if (
        quantityInput.value === "" ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {

        showError("Please enter a valid whole-number quantity.");

        return;

    }


    // VALIDATION 4: Discount.

    if (
        discountInput.value === "" ||
        !Number.isFinite(discountRate) ||
        discountRate < 0 ||
        discountRate > 100
    ) {

        showError("Discount must be between 0 and 100.");

        return;

    }


    // VALIDATION 5: GST.

    if (
        gstInput.value === "" ||
        !Number.isFinite(gstRate) ||
        gstRate < 0 ||
        gstRate > 100
    ) {

        showError("GST must be between 0 and 100.");

        return;

    }


    // ====================================
    // BREAKPOINT PRACTICE
    // ====================================

    // Set your breakpoint on this line.
    // Inspect price, quantity, discountRate and gstRate.

    const bill = calculateTotal(
        price,
        quantity,
        discountRate,
        gstRate
    );


    // ====================================
    // UPDATE PRODUCT INFORMATION
    // ====================================

    displayProduct.textContent = productName;

    displayPrice.textContent =
        formatCurrency(price);

    displayQuantity.textContent =
        quantity;


    // ====================================
    // UPDATE BILL SUMMARY
    // ====================================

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


    // ====================================
    // SUCCESS MESSAGE
    // ====================================

    message.textContent =
        "Your shopping bill has been calculated successfully!";

    message.className = "message success";


    // Additional debugging output.

    console.log("Bill updated successfully:", bill);

}


// ========================================
// STEP 6: REAL-TIME INPUT EVENTS
// ========================================

const inputFields = [

    productNameInput,

    priceInput,

    quantityInput,

    discountInput,

    gstInput

];


inputFields.forEach(function(input) {

    input.addEventListener("input", function() {

        updateBill();

    });

});


// ========================================
// STEP 7: RESET CALCULATOR
// ========================================

resetBtn.addEventListener("click", function() {

    productNameInput.value = "";

    priceInput.value = "";

    quantityInput.value = "";

    discountInput.value = 10;

    gstInput.value = 18;


    showError(
        "Enter product details to calculate your bill."
    );

    message.className = "message";


    console.log("SmartCart calculator reset.");

});


// ========================================
// STEP 8: APPLICATION START
// ========================================

console.log("SmartCart loaded successfully!");

