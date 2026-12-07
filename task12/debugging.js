
/* // BUG 1: Incorrect calculation
function calculateTotal(price, quantity) {
  return price + quantity;
}

// BUG 2: Incorrect condition
function checkEligibility(age) {
  if (age > 18) {
    return "Eligible";
  }
  return "Not eligible";
}

// BUG 3: Incorrect loop boundary
function displayNumbers() {
  for (let i = 1; i < 5; i++) {
    console.log(i);
  }
}

// BUG 4: Asynchronous result not handled correctly
function getUserData() {
  let user;

  setTimeout(() => {
    user = "Asma";
  }, 1000);

  console.log("User:", user);
}

console.log("Total:", calculateTotal(500, 3));
console.log("Eligibility:", checkEligibility(18));
displayNumbers();
getUserData(); */


// ==========================================
// DEBUGGING CODE: CORRECTED VERSIONS
// ==========================================

// FIX 1: Correct calculation using multiplication
function calculateTotal(price, quantity) {
  return price * quantity;
}

// FIX 2: Correct eligibility condition
function checkEligibility(age) {
  if (age >= 18) {
    return "Eligible";
  }
  return "Not eligible";
}

// FIX 3: Correct loop boundary
function displayNumbers() {
  for (let i = 1; i <= 5; i++) {
    console.log(i);
  }
}

// FIX 4: Handle asynchronous result using Promise
function getUserData() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Asma");
    }, 1000);
  });
}


// ==========================================
// TESTING ALL FOUR CORRECTED FUNCTIONS
// ==========================================

async function main() {

  console.log("========== DEBUGGING RESULTS ==========");

  // Test Bug 1
  console.log("\n1. Total:", calculateTotal(500, 3));

  // Test Bug 2
  console.log("\n2. Eligibility Tests:");
  console.log("Age 17:", checkEligibility(17));
  console.log("Age 18:", checkEligibility(18));
  console.log("Age 19:", checkEligibility(19));

  // Test Bug 3
  console.log("\n3. Numbers from 1 to 5:");
  displayNumbers();

  // Test Bug 4
  console.log("\n4. Asynchronous User Data:");
  const user = await getUserData();
  console.log("User:", user);

  console.log("\n========== ALL TESTS COMPLETED ==========");
}

// Execute the testing function
main();