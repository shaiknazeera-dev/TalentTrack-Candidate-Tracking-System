
// TalentTrack - Candidate Tracking System

const form = document.getElementById("candidateForm");
const nameInput = document.getElementById("candidateName");
const emailInput = document.getElementById("candidateEmail");
const skillsInput = document.getElementById("candidateSkills");
const experienceInput = document.getElementById("candidateExperience");
const statusInput = document.getElementById("candidateStatus");

const submitButton = document.getElementById("submitButton");
const cancelEdit = document.getElementById("cancelEdit");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

const candidateTable = document.getElementById("candidateTable");
const dashboardStats = document.getElementById("dashboardStats");
const emptyMessage = document.getElementById("emptyMessage");

const storageKey = "recruitmentCandidates";

let candidates = [];
let editingIndex = -1;

// Load saved candidate data

try {
    const savedData = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    if (Array.isArray(savedData)) {
        candidates = savedData;
    }
} catch (error) {
    alert("Saved candidate data could not be loaded.");
}

// Save candidate data

function saveCandidates() {
    try {
        localStorage.setItem(
            storageKey,
            JSON.stringify(candidates)
        );
    } catch (error) {
        alert("Changes could not be saved to browser storage.");
    }
}

// Dashboard statistics

function updateDashboard() {

    const statistics = [
        {
            title: "Total Candidates",
            count: candidates.length,
            className: "total"
        },
        {
            title: "Interviews",
            count: candidates.filter(
                c => c.status === "Interview Scheduled"
            ).length,
            className: "interviews"
        },
        {
            title: "Selected",
            count: candidates.filter(
                c => c.status === "Selected"
            ).length,
            className: "selected"
        },
        {
            title: "Rejected",
            count: candidates.filter(
                c => c.status === "Rejected"
            ).length,
            className: "rejected"
        }
    ];

    dashboardStats.replaceChildren();

    statistics.forEach(function (stat) {

        const card = document.createElement("div");

        card.className = "stat-card " + stat.className;

        const title = document.createElement("p");
        title.textContent = stat.title;

        const count = document.createElement("h3");
        count.textContent = stat.count;

        card.append(title, count);
        dashboardStats.appendChild(card);
    });
}

// Display candidates in table

function displayCandidates() {

    candidateTable.replaceChildren();

    const search = searchInput.value.trim().toLowerCase();
    const filter = statusFilter.value;

    let visibleCount = 0;

    candidates.forEach(function (candidate, index) {

        const matchesSearch =
            candidate.name.toLowerCase().includes(search) ||
            candidate.email.toLowerCase().includes(search) ||
            candidate.skills.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All Statuses" ||
            candidate.status === filter;

        if (!matchesSearch || !matchesStatus) {
            return;
        }

        visibleCount++;

        const row = document.createElement("tr");

        const values = [
            candidate.name,
            candidate.gender || "Not specified",
            candidate.email,
            candidate.skills || "Not specified",
            candidate.experience === ""
                ? "Not specified"
                : candidate.experience + " years"
        ];

        values.forEach(function (value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Status label

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className =
            "status-badge status-" +
            candidate.status.toLowerCase().replace(/\s+/g, "-");

        statusBadge.textContent = candidate.status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // Action buttons

        const actionCell = document.createElement("td");
        const actions = document.createElement("div");

        actions.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function () {
            editCandidate(index);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteCandidate(index);
        });

        actions.append(editButton, deleteButton);
        actionCell.appendChild(actions);
        row.appendChild(actionCell);

        candidateTable.appendChild(row);
    });

    emptyMessage.hidden = visibleCount !== 0;

    updateDashboard();
}

// Add or update candidate

form.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!form.reportValidity()) {
        return;
    }

    const candidate = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        skills: skillsInput.value.trim(),
        experience: experienceInput.value,
        status: statusInput.value
    };

    if (candidate.name === "") {
        alert("Please enter candidate name.");
        nameInput.focus();
        return;
    }

    if (editingIndex === -1) {

        candidates.push(candidate);

    } else {

       candidates[editingIndex] = {
    ...candidates[editingIndex],
    ...candidate
};
    }

    saveCandidates();

    resetForm();

    searchInput.value = "";
    statusFilter.value = "All Statuses";

    displayCandidates();
});

// Edit candidate

function editCandidate(index) {

    const candidate = candidates[index];

    nameInput.value = candidate.name;
    emailInput.value = candidate.email;
    skillsInput.value = candidate.skills;
    experienceInput.value = candidate.experience;
    statusInput.value = candidate.status;

    editingIndex = index;

    submitButton.textContent = "Update Candidate";
    cancelEdit.hidden = false;

    document.getElementById("add-candidate")
        .scrollIntoView({ behavior: "smooth" });

    nameInput.focus({ preventScroll: true });
}

// Delete candidate

function deleteCandidate(index) {

    const confirmed = confirm(
        "Delete " + candidates[index].name + "?"
    );

    if (confirmed) {

        candidates.splice(index, 1);

        saveCandidates();
        resetForm();
        displayCandidates();
    }
}

// Reset form

function resetForm() {

    form.reset();

    editingIndex = -1;

    submitButton.textContent = "Add Candidate";
    cancelEdit.hidden = true;
}

// Cancel editing

cancelEdit.addEventListener("click", resetForm);

// Search and filter

searchInput.addEventListener("input", displayCandidates);

statusFilter.addEventListener("change", displayCandidates);

// Initialize application

displayCandidates();
// Quick Add Candidate

const quickAddForm = document.getElementById("quickAddForm");

quickAddForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const quickName = document.getElementById("quickName");

    const gender = quickAddForm.querySelector(
        'input[name="gender"]:checked'
    );

    const quickStatus = document.getElementById("quickStatus");

    if (!quickName.value.trim() || !gender) {
        alert("Please enter name and select gender.");
        return;
    }

    const candidate = {
        name: quickName.value.trim(),
        gender: gender.value,
        email: "",
        skills: "",
        experience: "",
        status: quickStatus.value
    };

    candidates.push(candidate);

    saveCandidates();

    searchInput.value = "";
    statusFilter.value = "All Statuses";

    displayCandidates();

    quickAddForm.reset();

    alert("Candidate added successfully!");
});