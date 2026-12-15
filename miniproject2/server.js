
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;

const appointmentsFile = path.join(__dirname, "appointments.json");
const doctorsFile = path.join(__dirname, "doctors.json");
const htmlFile = path.join(__dirname, "index.html");

const doctors = [
  "Dr. Anjali Rao (Cardiology)",
  "Dr. Rahul Sharma (General Medicine)",
  "Dr. Priya Reddy (Dermatology)"
];

const availableTimes = [
  "10:00 AM - 10:30 AM",
  "11:00 AM - 11:30 AM",
  "12:00 PM - 12:30 PM",
  "02:00 PM - 02:30 PM",
  "03:00 PM - 03:30 PM"
];

// Create JSON files if they do not exist.
if (!fs.existsSync(appointmentsFile)) {
  fs.writeFileSync(appointmentsFile, JSON.stringify([], null, 2));
}

if (!fs.existsSync(doctorsFile)) {
  fs.writeFileSync(doctorsFile, JSON.stringify(doctors, null, 2));
}

// Read JSON file.
function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    return [];
  }
}

// Send JSON response.
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json"
  });

  res.end(JSON.stringify(data));
}

// Get current week's Sunday and Saturday.
function getWeekRange() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());

  const saturday = new Date(sunday);
  saturday.setDate(sunday.getDate() + 6);

  return { today, sunday, saturday };
}

// Convert DD MMM YYYY into a local date.
function parseAppointmentDate(dateText) {
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(dateText);

  if (!match) {
    return null;
  }

  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3,
    May: 4, Jun: 5, Jul: 6, Aug: 7,
    Sep: 8, Oct: 9, Nov: 10, Dec: 11
  };

  const day = Number(match[1]);
  const monthName =
    match[2].charAt(0).toUpperCase() +
    match[2].slice(1).toLowerCase();

  const month = months[monthName];
  const year = Number(match[3]);

  if (month === undefined) {
    return null;
  }

  const date = new Date(year, month, day);

  // Reject impossible dates.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  date.setHours(0, 0, 0, 0);

  return date;
}

// Validate appointment date.
function validateAppointmentDate(dateText) {
  const date = parseAppointmentDate(dateText);

  if (!date) {
    return false;
  }

  const { today, sunday, saturday } = getWeekRange();

  // Reject past dates and dates outside this week.
  if (date < today || date < sunday || date > saturday) {
    return false;
  }

  // Sunday is a holiday.
  if (date.getDay() === 0) {
    return false;
  }

  return true;
}

// Handle requests.
function handleRequest(req, res) {

  // Home page.
  if (req.method === "GET" && req.url === "/") {
    fs.readFile(htmlFile, (error, content) => {
      if (error) {
        res.writeHead(500);
        return res.end("Unable to load appointment page.");
      }

      res.writeHead(200, {
        "Content-Type": "text/html"
      });

      res.end(content);
    });

    return;
  }

  // Get all appointments.
  if (req.method === "GET" && req.url === "/appointments") {
    return sendJSON(res, 200, readJSON(appointmentsFile));
  }

  // Book appointment.
  if (req.method === "POST" && req.url === "/appointments") {

    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {

      try {
        const data = JSON.parse(body);

        const patientName = String(data.patientName || "").trim();
        const phone = String(data.phone || "").trim();
        const doctor = data.doctor;
        const date = String(data.date || "").trim();
        const time = String(data.time || "").trim();

        // Validate patient name.
        if (!patientName) {
          return sendJSON(res, 400, {
            message: "Patient name is required."
          });
        }

        // Validate phone.
        if (!/^[0-9]{10}$/.test(phone)) {
          return sendJSON(res, 400, {
            message: "Enter a valid 10-digit phone number."
          });
        }

        // Validate doctor.
        const doctorList = readJSON(doctorsFile);

        if (!doctorList.includes(doctor)) {
          return sendJSON(res, 400, {
            message: "Please select a valid doctor."
          });
        }

        // Validate date.
        if (!validateAppointmentDate(date)) {
          return sendJSON(res, 400, {
            message: "Invalid appointment date. Sunday is a holiday. Select a valid date from this week's Monday to Saturday schedule."
          });
        }

        // Validate time slot.
        if (!availableTimes.includes(time)) {
          return sendJSON(res, 400, {
            message: "Please select a valid 30-minute appointment slot."
          });
        }

        const appointments = readJSON(appointmentsFile);

        // Combine date and time.
        const timeSlot = date + " - " + time;

        // Check duplicate appointment for the same doctor.
        const alreadyBooked = appointments.some(appointment =>
          appointment.doctor === doctor &&
          appointment.timeSlot === timeSlot
        );

        if (alreadyBooked) {
          return sendJSON(res, 409, {
            message: "This doctor has already been booked for this time. Please select another slot."
          });
        }

        // Create new appointment.
        const newAppointment = {
          id: "APT-" + (1001 + appointments.length),
          patientName,
          phone,
          doctor,
          date,
          time,
          timeSlot,
          status: "Booked",
          createdAt: new Date().toISOString()
        };

        appointments.push(newAppointment);

        // Save appointment.
        fs.writeFileSync(
          appointmentsFile,
          JSON.stringify(appointments, null, 2)
        );

        return sendJSON(res, 201, {
          message: "Appointment booked successfully.",
          appointment: newAppointment
        });

      } catch (error) {
        return sendJSON(res, 400, {
          message: "Invalid request data."
        });
      }
    });

    return;
  }

  // Invalid route.
  sendJSON(res, 404, {
    message: "Route not found."
  });
}

// Start server.
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(
    "Appointment Booking Server running at http://localhost:" + PORT
  );
});
