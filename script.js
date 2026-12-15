
/* =================================
   SMART SUPPORT - JAVASCRIPT
   Intelligent IT Ticketing System
   Version 1.0
================================= */

// SLA duration in hours based on priority
const SLA_HOURS = {
    Critical: 1,
    High: 4,
    Medium: 8,
    Low: 24
};

// Local storage key
const STORAGE_KEY = "smartSupportTickets";

// Demo tickets
function createDemoTickets() {
    const now = Date.now();

    return [
        {
            id: "TKT-1001",
            employee: "Ahmed Ali",
            subject: "Internet connection is not working",
            description: "Unable to connect to the company network.",
            department: "Network Support",
            priority: "Critical",
            status: "Open",
            createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString()
        },
        {
            id: "TKT-1002",
            employee: "Sara Mohammed",
            subject: "Printer paper jam",
            description: "The office printer is not printing.",
            department: "Maintenance",
            priority: "High",
            status: "In Progress",
            createdAt: new Date(now - 1 * 60 * 60 * 1000).toISOString()
        },
        {
            id: "TKT-1003",
            employee: "Omar Khaled",
            subject: "Computer screen issue",
            description: "The computer screen is not displaying correctly.",
            department: "Technical Support",
            priority: "Medium",
            status: "Open",
            createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString()
        },
        {
            id: "TKT-1004",
            employee: "Mona Saleh",
            subject: "Email account access",
            description: "Unable to access the company email account.",
            department: "Systems Support",
            priority: "Low",
            status: "Resolved",
            createdAt: new Date(now - 5 * 60 * 60 * 1000).toISOString()
        }
    ];
}

// Load saved tickets or create demo data
function loadTickets() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);
            return Array.isArray(parsed) ? parsed : createDemoTickets();
        }
    } catch (error) {
        console.error("Unable to load tickets:", error);
    }

    return createDemoTickets();
}

let tickets = loadTickets();

// Save tickets
function saveTickets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

// Automatically classify ticket using keywords
function classifyTicket(subject, description) {
    const text = (subject + " " + description).toLowerCase();

    const rules = [
        {
            keywords: ["network", "internet", "connection", "wifi", "wi-fi", "router"],
            department: "Network Support"
        },
        {
            keywords: ["printer", "ink", "paper", "scanner", "jam"],
            department: "Maintenance"
        },
        {
            keywords: ["computer", "device", "screen", "keyboard", "mouse", "hardware"],
            department: "Technical Support"
        },
        {
            keywords: ["email", "account", "password", "login", "system"],
            department: "Systems Support"
        }
    ];

    for (const rule of rules) {
        if (rule.keywords.some(keyword => text.includes(keyword))) {
            return rule.department;
        }
    }

    return "Technical Support";
}

// Calculate SLA deadline
function getDeadline(ticket) {
    const created = new Date(ticket.createdAt).getTime();
    const duration = SLA_HOURS[ticket.priority] || 8;

    return created + duration * 60 * 60 * 1000;
}

// Calculate remaining SLA time
function getRemainingTime(ticket) {
    if (ticket.status === "Resolved") {
        return "Completed";
    }

    const remaining = getDeadline(ticket) - Date.now();

    if (remaining <= 0) {
        return "Overdue";
    }

    const hours = Math.floor(remaining / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));

    return hours + "h " + minutes + "m left";
}

// Safely display text in HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Update dashboard statistics
function updateDashboard() {
    const total = tickets.length;
    const open = tickets.filter(ticket => ticket.status === "Open" || ticket.status === "In Progress").length;
    const resolved = tickets.filter(ticket => ticket.status === "Resolved").length;
    const overdue = tickets.filter(ticket =>
        ticket.status !== "Resolved" && getDeadline(ticket) < Date.now()
    ).length;

    document.getElementById("totalTickets").textContent = total;
    document.getElementById("openTickets").textContent = open;
    document.getElementById("resolvedTickets").textContent = resolved;
    document.getElementById("overdueTickets").textContent = overdue;
}

// Display tickets in the table


function renderTickets() {
    const tableBody = document.getElementById("ticketTableBody");

    const search = document.getElementById("ticketSearch").value.trim().toLowerCase();
    const status = document.getElementById("statusFilter").value;
    const priority = document.getElementById("priorityFilter").value;
    const department = document.getElementById("departmentFilter").value;

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch =
            ticket.id.toLowerCase().includes(search) ||
            ticket.employee.toLowerCase().includes(search) ||
            ticket.subject.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || ticket.status === status;

        const matchesPriority =
            priority === "All" || ticket.priority === priority;

        const matchesDepartment =
            department === "All" || ticket.department === department;

        return matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesDepartment;
    });

    if (filteredTickets.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No matching tickets found.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = filteredTickets.map(ticket => {
        const remaining = getRemainingTime(ticket);

        return `
            <tr>
                <td>${escapeHTML(ticket.id)}</td>
                <td>
                    <strong>${escapeHTML(ticket.subject)}</strong>
                    <br>
                    <small>${escapeHTML(ticket.employee)}</small>
                </td>
                <td>${escapeHTML(ticket.department)}</td>
                <td>${escapeHTML(ticket.priority)}</td>
                <td>
                    <select
                        onchange="updateTicketStatus('${escapeHTML(ticket.id)}', this.value)"
                        aria-label="Update ticket status"
                    >
                        <option value="Open" ${ticket.status === "Open" ? "selected" : ""}>Open</option>
                        <option value="In Progress" ${ticket.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="Resolved" ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option>
                    </select>
                </td>
                <td>${escapeHTML(remaining)}</td>
            </tr>
        `;
    }).join("");
}

    const tableBody = document.getElementById("ticketTableBody");

    const search = document.getElementById("ticketSearch").value.trim().toLowerCase();
    const status = document.getElementById("statusFilter").value;
    const priority = document.getElementById("priorityFilter").value;
    const department = document.getElementById("departmentFilter").value;

    const filteredTickets = tickets.filter(ticket => {

        const matchesSearch =
            ticket.id.toLowerCase().includes(search) ||
            ticket.employee.toLowerCase().includes(search) ||
            ticket.subject.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || ticket.status === status;

        const matchesPriority =
            priority === "All" || ticket.priority === priority;

        const matchesDepartment =
            department === "All" || ticket.department === department;

        return matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesDepartment;
    });

    if (filteredTickets.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No matching tickets found.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = filteredTickets.map(ticket => {
        const remaining = getRemainingTime(ticket);

        return `
            <tr>
                <td>${escapeHTML(ticket.id)}</td>
                <td>
                    <strong>${escapeHTML(ticket.subject)}</strong>
                    <br>
                    <small>${escapeHTML(ticket.employee)}</small>
                </td>
                <td>${escapeHTML(ticket.department)}</td>
                <td>${escapeHTML(ticket.priority)}</td>
                <td>
                    <select
                        onchange="updateTicketStatus('${escapeHTML(ticket.id)}', this.value)"
                        aria-label="Update ticket status"
                    >
                        <option value="Open" ${ticket.status === "Open" ? "selected" : ""}>Open</option>
                        <option value="In Progress" ${ticket.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="Resolved" ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option>
                    </select>
                </td>
                <td>${escapeHTML(remaining)}</td>
            </tr>
        `;
    }).join("");
}

    const tableBody = document.getElementById("ticketTableBody");

    if (tickets.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No tickets available.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = tickets.map(ticket => {
        const remaining = getRemainingTime(ticket);

        return `
            <tr>
                <td>${escapeHTML(ticket.id)}</td>
                <td>
                    <strong>${escapeHTML(ticket.subject)}</strong>
                    <br>
                    <small>${escapeHTML(ticket.employee)}</small>
                </td>
                <td>${escapeHTML(ticket.department)}</td>
                <td>${escapeHTML(ticket.priority)}</td>
                <td>
                    <select
                        onchange="updateTicketStatus('${escapeHTML(ticket.id)}', this.value)"
                        aria-label="Update ticket status"
                    >
                        <option value="Open" ${ticket.status === "Open" ? "selected" : ""}>Open</option>
                        <option value="In Progress" ${ticket.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="Resolved" ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option>
                    </select>
                </td>
                <td>${escapeHTML(remaining)}</td>
            </tr>
        `;
    }).join("");
}

// Display SLA alerts
function renderSLAAlerts() {
    const alertContainer = document.getElementById("slaAlerts");

    const activeTickets = tickets.filter(ticket => ticket.status !== "Resolved");

    const alerts = activeTickets.filter(ticket => {
        const remaining = getDeadline(ticket) - Date.now();
        return remaining <= 60 * 60 * 1000;
    });

    if (alerts.length === 0) {
        alertContainer.innerHTML = "<p>No SLA alerts currently.</p>";
        return;
    }

    alertContainer.innerHTML = alerts.map(ticket => {
        const overdue = getDeadline(ticket) < Date.now();

        return `
            <div style="padding: 12px; margin-bottom: 10px; border-radius: 7px; background: ${overdue ? "#fee2e2" : "#fff7ed"}; color: ${overdue ? "#b91c1c" : "#c2410c"};">
                <strong>${overdue ? "Overdue Ticket" : "SLA Warning"}</strong>
                <p>${escapeHTML(ticket.id)} - ${escapeHTML(ticket.subject)}</p>
                <small>${overdue ? "The SLA deadline has passed." : "Less than one hour remains."}</small>
            </div>
        `;
    }).join("");
}

// Update ticket status
function updateTicketStatus(ticketId, newStatus) {
    const ticket = tickets.find(item => item.id === ticketId);

    if (!ticket) return;

    ticket.status = newStatus;

    if (newStatus === "Resolved") {
        ticket.resolvedAt = new Date().toISOString();
    } else {
        delete ticket.resolvedAt;
    }

    saveTickets();
    renderApp();
}

// Create a new ticket
document.getElementById("ticketForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const employee = document.getElementById("employeeName").value.trim();
    const subject = document.getElementById("ticketSubject").value.trim();
    const description = document.getElementById("ticketDescription").value.trim();
    const priority = document.getElementById("ticketPriority").value;

    if (!employee || !subject || !description) {
        alert("Please complete all required fields.");
        return;
    }

    const department = classifyTicket(subject, description);

    const newTicket = {
        id: "TKT-" + Date.now(),
        employee: employee,
        subject: subject,
        description: description,
        department: department,
        priority: priority,
        status: "Open",
        createdAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);

    saveTickets();
    renderApp();

    this.reset();

    alert("Ticket created successfully!\nAssigned Department: " + department);
});


// Generate Reports & Analytics
function updateReports() {
    const total = tickets.length;

    const open = tickets.filter(ticket =>
        ticket.status === "Open" ||
        ticket.status === "In Progress"
    ).length;

    const resolved = tickets.filter(ticket =>
        ticket.status === "Resolved"
    ).length;

    const overdue = tickets.filter(ticket =>
        ticket.status !== "Resolved" &&
        getDeadline(ticket) < Date.now()
    ).length;

    // Update report statistics
    document.getElementById("reportTotal").textContent = total;
    document.getElementById("reportOpen").textContent = open;
    document.getElementById("reportResolved").textContent = resolved;
    document.getElementById("reportOverdue").textContent = overdue;

    // Calculate resolution rate
    const resolutionRate = total > 0
        ? Math.round((resolved / total) * 100)
        : 0;

    document.getElementById("resolutionBar").style.width =
        resolutionRate + "%";

    document.getElementById("resolutionText").textContent =
        resolutionRate + "% Resolved";

    // Department performance
    const departments = [
        "Network Support",
        "Maintenance",
        "Technical Support",
        "Systems Support"
    ];

    const reportContainer =
        document.getElementById("departmentReports");

    reportContainer.innerHTML = departments.map(department => {
        const count = tickets.filter(ticket =>
            ticket.department === department
        ).length;

        return `
            <div style="
                padding: 15px;
                margin-bottom: 10px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                display: flex;
                justify-content: space-between;
            ">
                <strong>${escapeHTML(department)}</strong>
                <span>${count} Tickets</span>
            </div>
        `;
    }).join("");
}

// Refresh all dashboard sections
function renderApp() {
    updateDashboard();
    renderTickets();
    renderSLAAlerts();
    updateReports();
}


// Connect search and filter controls
document.getElementById("ticketSearch").addEventListener("input", renderTickets);
document.getElementById("statusFilter").addEventListener("change", renderTickets);
document.getElementById("priorityFilter").addEventListener("change", renderTickets);
document.getElementById("departmentFilter").addEventListener("change", renderTickets);

// Start the system
renderApp();
// Refresh SLA information periodically
setInterval(renderApp, 60000);
// Export tickets to CSV
function exportTicketsCSV() {

    if (tickets.length === 0) {
        alert("No tickets available to export.");
        return;
    }

    const headers = [
        "Ticket ID",
        "Employee",
        "Subject",
        "Description",
        "Department",
        "Priority",
        "Status",
        "Created Date",
        "SLA Deadline"
    ];

    const rows = tickets.map(ticket => [
        ticket.id,
        ticket.employee,
        ticket.subject,
        ticket.description,
        ticket.department,
        ticket.priority,
        ticket.status,
        ticket.createdAt,
        ticket.deadline
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Smart-Support-Tickets.csv";

    link.click();

    URL.revokeObjectURL(link.href);
}
