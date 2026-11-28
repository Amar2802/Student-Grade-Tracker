document.addEventListener("DOMContentLoaded", function () {
    // Mobile sidebar toggle
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebar = document.getElementById("sidebar");

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", function () {
            sidebar.classList.toggle("show");
        });

        // Close sidebar when clicking outside on mobile
        document.addEventListener("click", function (event) {
            if (
                window.innerWidth < 992 &&
                sidebar.classList.contains("show") &&
                !sidebar.contains(event.target) &&
                !sidebarToggle.contains(event.target)
            ) {
                sidebar.classList.remove("show");
            }
        });
    }

    // Auto-fill maximum marks when selecting a subject on Add Marks page
    const subjectSelect = document.getElementById("subject_id");
    const maxMarksInput = document.getElementById("maximum_marks");

    if (subjectSelect && maxMarksInput) {
        const updateDefaultMaxMarks = () => {
            const selectedOption = subjectSelect.options[subjectSelect.selectedIndex];
            const defaultMax = selectedOption ? selectedOption.getAttribute("data-max-marks") : "";
            if (defaultMax && !maxMarksInput.dataset.userEdited) {
                maxMarksInput.value = defaultMax;
            }
        };

        // Only auto-fill if input is currently empty
        if (!maxMarksInput.value) {
            updateDefaultMaxMarks();
        }

        subjectSelect.addEventListener("change", function () {
            delete maxMarksInput.dataset.userEdited;
            updateDefaultMaxMarks();
        });

        maxMarksInput.addEventListener("input", function () {
            maxMarksInput.dataset.userEdited = "true";
        });
    }

    // Client-side validation for marks form (obtained <= maximum and >= 0)
    const marksForm = document.getElementById("marksForm");
    if (marksForm) {
        marksForm.addEventListener("submit", function (event) {
            const obtainedEl = document.getElementById("obtained_marks");
            const maxEl = document.getElementById("maximum_marks");
            const errorBox = document.getElementById("marksValidationError");

            const obtained = parseFloat(obtainedEl.value);
            const maximum = parseFloat(maxEl.value);

            let message = "";
            if (isNaN(maximum) || maximum <= 0) {
                message = "Maximum marks must be greater than 0.";
            } else if (isNaN(obtained) || obtained < 0) {
                message = "Obtained marks cannot be negative.";
            } else if (obtained > maximum) {
                message = "Obtained marks cannot exceed maximum marks.";
            }

            if (message) {
                event.preventDefault();
                if (errorBox) {
                    errorBox.textContent = message;
                    errorBox.classList.remove("d-none");
                } else {
                    alert(message);
                }
            } else if (errorBox) {
                errorBox.classList.add("d-none");
            }
        });
    }
});
