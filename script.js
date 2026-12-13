
$(document).ready(function () {

    let currentStep = 0;
    let educationCount = 1;
    let experienceCount = 1;
    let skills = [];

    function showStep(step) {

        $(".form-section").removeClass("active");
        $(".form-section").eq(step).addClass("active");

        $(".steps span").removeClass("active");
        $(".steps span").eq(step).addClass("active");

        currentStep = step;

        $("#progressBar").css("width", ((step + 1) * 20) + "%");

        $("#prevBtn").prop("disabled", step === 0);
        $("#nextBtn").prop("hidden", step === 4);
        $("#submitBtn").prop("hidden", step !== 4);

        $("#message").text("");

    }

    function validateStep() {

        let valid = true;

        $(".form-section").eq(currentStep)
            .find(":input[required]:enabled").each(function () {

                if (!this.checkValidity()) {
                    this.reportValidity();
                    valid = false;
                    return false;
                }

            });

        if (currentStep === 4 && skills.length === 0) {
            $("#message").text("Please add at least one skill.");
            valid = false;
        }

        return valid;
    }

    $("#nextBtn").click(function () {

        if (validateStep()) {
            showStep(currentStep + 1);
        }

    });

    $("#prevBtn").click(function () {
        showStep(currentStep - 1);
    });

    // Add education
    $("#addEducation").click(function () {

        let n = educationCount++;

        $("#educationList").append(`
            <div class="repeat-card">
                <h3>Qualification ${n + 1}</h3>

                <div class="grid">
                    <label>Degree *
                        <input name="education[${n}][degree]" required>
                    </label>

                    <label>Institution *
                        <input name="education[${n}][institution]" required>
                    </label>

                    <label>Year *
                        <input type="number" name="education[${n}][year]" required>
                    </label>

                    <label>CGPA / Percentage
                        <input name="education[${n}][score]">
                    </label>
                </div>

                <button type="button" class="remove-btn">Remove</button>
            </div>
        `);

    });

    // Add experience
    $("#addExperience").click(function () {

        let n = experienceCount++;

        $("#experienceList").append(`
            <div class="repeat-card">
                <h3>Experience ${n + 1}</h3>

                <div class="grid">
                    <label>Job Title
                        <input name="experience[${n}][title]">
                    </label>

                    <label>Company
                        <input name="experience[${n}][company]">
                    </label>

                    <label>From
                        <input type="month" name="experience[${n}][from]">
                    </label>

                    <label>To
                        <input type="month" name="experience[${n}][to]">
                    </label>

                    <label class="full">Responsibilities
                        <textarea name="experience[${n}][details]"></textarea>
                    </label>
                </div>

                <button type="button" class="remove-btn">Remove</button>
            </div>
        `);

    });

    // Remove dynamically added cards
    $(document).on("click", ".remove-btn", function () {
        $(this).closest(".repeat-card").remove();
    });

    // Fresher checkbox
    $("#fresher").change(function () {

        $("#experienceArea").toggle(!this.checked);

        $("#experienceArea").find(":input")
            .prop("disabled", this.checked);

    });

    // Add skills
    function renderSkills() {

        $("#skillTags").empty();

        skills.forEach(function (skill, index) {

            let tag = $("<span>")
                .addClass("skill-tag")
                .text(skill + " ");

            $("<button>")
                .attr("type", "button")
                .text("×")
                .click(function () {
                    skills.splice(index, 1);
                    renderSkills();
                })
                .appendTo(tag);

            $("#skillTags").append(tag);

        });

        $("#skills").val(skills.join(","));

    }

    function addSkill() {

        let skill = $("#skillInput").val().trim();

        if (skill && !skills.some(s => s.toLowerCase() === skill.toLowerCase())) {
            skills.push(skill);
            renderSkills();
        }

        $("#skillInput").val("");

    }

    $("#addSkill").click(addSkill);

    $("#skillInput").keydown(function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            addSkill();
        }
    });

    // Resume validation
    $("#resume").change(function () {

        let file = this.files[0];

        if (!file) return;

        let allowed = /\.(pdf|doc|docx)$/i.test(file.name);

        if (!allowed || file.size > 2 * 1024 * 1024) {
            alert("Upload PDF, DOC or DOCX files up to 2MB.");
            this.value = "";
        }

    });

    // Submit application
    $("#applicationForm").submit(function (e) {

        e.preventDefault();

        if (!validateStep()) return;

        let form = this;

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        if (!$("#resume")[0].files.length) {
            $("#message").text("Please upload your resume.");
            return;
        }

        let data = new FormData(form);

        $("#submitBtn").prop("disabled", true).text("Submitting...");

        $.ajax({
            url: "submit.php",
            type: "POST",
            data: data,
            processData: false,
            contentType: false,
            dataType: "json",

            success: function (response) {

                if (response.success) {

                    $("#applicationForm").html(`
                        <div style="text-align:center;padding:40px">
                            <h2>✓ Application Submitted!</h2>
                            <p>${response.message}</p>
                            <p>Reference: ${response.reference}</p>
                        </div>
                    `);

                } else {
                    $("#message").text(response.message);
                    $("#submitBtn").prop("disabled", false)
                        .text("Submit Application");
                }

            },

            error: function () {

                $("#message").text(
                    "Submission failed. Please check your PHP server."
                );

                $("#submitBtn").prop("disabled", false)
                    .text("Submit Application");

            }

        });

    });

});
