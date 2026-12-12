
let allBugs = [];

// ==================================
// 1. GET BUGS FROM BACKEND
// ==================================

function loadBugs() {

    fetch("/bugs")
        .then(response => response.json())
        .then(data => {

            allBugs = data;

            // Update dashboard
            const totalBugs = data.length;

            const openBugs = data.filter(bug =>
                bug.status === "Open"
            ).length;

            const resolvedBugs = data.filter(bug =>
                bug.status === "Resolved"
            ).length;

            const inProgressBugs = data.filter(bug =>
                bug.status === "In Progress"
            ).length;

            document.getElementById("totalBugs").innerText = totalBugs;
            document.getElementById("openBugs").innerText = openBugs;
            document.getElementById("resolvedBugs").innerText = resolvedBugs;
            document.getElementById("inProgressBugs").innerText = inProgressBugs;

            // Display all bugs
            displayBugs(allBugs);
        });
}


// ==================================
// 2. DISPLAY BUGS
// ==================================

function displayBugs(bugs) {

    const bugList = document.getElementById("bugList");

    bugList.innerHTML = "";

    if (bugs.length === 0) {
        bugList.innerHTML = "<p>No bugs found.</p>";
        return;
    }

    bugs.forEach(bug => {

        bugList.innerHTML += `
           <div class="bug-item ${bug.severity.toLowerCase()}-border">

                <h3>${bug.title}</h3>

                <p>
    Severity:
    <span class="severity ${bug.severity.toLowerCase()}">
        ${bug.severity}
    </span>
</p>

<p>
    Status:
    <span class="status ${bug.status.toLowerCase().replace(" ", "-")}">
        ${bug.status}
    </span>
</p>

                <form class="update-form" data-id="${bug.id}">

                    <select name="status">
                        <option value="Open" ${bug.status === "Open" ? "selected" : ""}>Open</option>

                        <option value="In Progress" ${bug.status === "In Progress" ? "selected" : ""}>In Progress</option>

                        <option value="Resolved" ${bug.status === "Resolved" ? "selected" : ""}>Resolved</option>
                    </select>

                    <button type="submit">Update Status</button>

                </form>

                <button class="delete-btn" data-id="${bug.id}">
                    Delete Bug
                </button>

            </div>
        `;
    });
}


// Load bugs when page opens
loadBugs();


// ==================================
// 3. ADD NEW BUG
// ==================================

const bugForm = document.getElementById("bugForm");

bugForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("title").value;
    const severity = document.getElementById("severity").value;
    const status = document.getElementById("status").value;

    fetch("/bugs", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            title: title,
            severity: severity,
            status: status
        })

    })
    .then(response => response.json())
    .then(data => {

        alert("Bug added successfully!");

        bugForm.reset();

        loadBugs();
    });
});


// ==================================
// 4. UPDATE BUG STATUS
// ==================================

document.getElementById("bugList").addEventListener("submit", function(event) {

    if (event.target.classList.contains("update-form")) {

        event.preventDefault();

        const bugId = event.target.dataset.id;
        const status = event.target.elements.status.value;

        fetch(`/bugs/${bugId}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                status: status
            })

        })
        .then(response => response.json())
        .then(data => {

            alert("Bug status updated successfully!");

            loadBugs();
        });
    }
});


// ==================================
// 5. DELETE BUG
// ==================================

document.getElementById("bugList").addEventListener("click", function(event) {

    if (event.target.classList.contains("delete-btn")) {

        const bugId = event.target.dataset.id;

        const confirmDelete = confirm("Are you sure you want to delete this bug?");

        if (confirmDelete) {

            fetch(`/bugs/${bugId}`, {
                method: "DELETE"
            })
            .then(response => response.json())
            .then(data => {

                alert("Bug deleted successfully!");

                loadBugs();
            });
        }
    }
});


// ==================================
// 6. SEARCH BUGS
// ==================================


 // ==================================
 // 6. SEARCH AND STATUS FILTER
 // ==================================

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

function applyFilters() {

    const searchText = searchInput.value.toLowerCase();
    const selectedStatus = statusFilter.value;

    const filteredBugs = allBugs.filter(bug => {

        const matchesSearch =
            bug.title.toLowerCase().includes(searchText) ||
            bug.severity.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            bug.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    displayBugs(filteredBugs);
}


// Listen for search input
searchInput.addEventListener("input", applyFilters);


// Listen for status selection
statusFilter.addEventListener("change", applyFilters);
