// Set a global variable to keep track of the current language.
let currentLanguage = "en";

const translations = {
    en: {
        judgeName: "Judge Name:",
        selectResult: "Select Result:",
        round: "Round:",
        submit: "Submit",
        rounds: ["Round 1", "Round 2", "Round 3", "Round 4", "Round 5"],
        noRounds: "No rounds available",
    },
    vi: {
        judgeName: "Tên Giám Khảo:",
        selectResult: "Chọn Kết Quả:",
        round: "Vòng:",
        submit: "Gửi",
        rounds: ["Vòng 1", "Vòng 2", "Vòng 3", "Vòng 4", "Vòng 5"],
        noRounds: "Không có vòng nào khả dụng",
    },
    jp: {
        judgeName: "審査員名:",
        selectResult: "結果を選択:",
        round: "ラウンド:",
        submit: "送信",
        rounds: ["ラウンド1", "ラウンド2", "ラウンド3", "ラウンド4", "ラウンド5"],
        noRounds: "利用可能なラウンドがありません"
    },
};

// Update the round options based on the judge's submitted rounds
function updateRoundOptions(judgeName) {
    fetch("/api/get-submitted-rounds?judgeName=" + encodeURIComponent(judgeName))
        .then((response) => response.json())
        .then((submittedRounds) => {
            const roundSelect = document.getElementById("round");
            roundSelect.innerHTML = "";

            // Use the current language translations for round labels
            const allRounds = translations[currentLanguage].rounds.map((label, index) => {
                return { value: (index + 1).toString(), label: label };
            });

            // Add only rounds that are not submitted
            allRounds.forEach((round) => {
                if (!submittedRounds.includes(Number(round.value))) {
                    const option = document.createElement("option");
                    option.value = round.value;
                    option.textContent = round.label;
                    roundSelect.appendChild(option);
                }
            });

            // If no rounds are available, show a disabled option
            if (roundSelect.options.length === 0) {
                const option = document.createElement("option");
                option.textContent = translations[currentLanguage].noRounds;
                option.disabled = true;
                roundSelect.appendChild(option);
            }
        })
        .catch((error) => {
            console.error("Error fetching submitted rounds:", error);
        });
}

// Color selection handling
const colorBoxes = document.querySelectorAll(".color-box");
let selectedColor = "";

colorBoxes.forEach((box) => {
    box.addEventListener("click", function () {
        colorBoxes.forEach((b) => b.classList.remove("selected"));
        this.classList.add("selected");
        selectedColor = this.getAttribute("data-color");
    });
});

// Load judgeName from localStorage (if available) and update rounds accordingly
document.addEventListener("DOMContentLoaded", function () {
    const storedJudgeName = localStorage.getItem("judgeName");
    if (storedJudgeName) {
        const judgeNameInput = document.getElementById("judgeName");
        judgeNameInput.value = storedJudgeName;
        updateRoundOptions(storedJudgeName);
    }
});

// Update round options when judgeName input loses focus
document.getElementById("judgeName").addEventListener("blur", function () {
    const name = this.value.trim().toUpperCase();
    if (name) {
        updateRoundOptions(name);
    }
});

// Submit form event
document.getElementById("scoreForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const judgeName = document.getElementById("judgeName").value.trim().toUpperCase();
    const color = selectedColor;
    const round = document.getElementById("round").value;

    // Save judgeName to localStorage
    localStorage.setItem("judgeName", judgeName);

    fetch("/api/submit-score", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ judgeName, color, round }),
    })
        .then((response) => {
            if (response.ok) {
                const successMessage = document.createElement("div");
                successMessage.className = "success-message";
                successMessage.textContent = "Score submitted successfully!";
                successMessage.style.color = "#28a745";
                successMessage.style.fontWeight = "bold";
                document.querySelector(".container").appendChild(successMessage);

                // Clear form (keeping the judge name) and reset color selection
                document.getElementById("scoreForm").reset();
                document.getElementById("judgeName").value = judgeName;
                selectedColor = "";
                colorBoxes.forEach((box) => box.classList.remove("selected"));

                // Update round options after submission
                updateRoundOptions(judgeName);

                // Remove success message after 3 seconds
                setTimeout(() => {
                    successMessage.remove();
                }, 3000);
            } else {
                return response.json().then((data) => {
                    alert(data.message);
                });
            }
        })
        .catch((error) => {
            alert("Error submitting score: " + error.message);
        });
});

// Automatically update the round options every 5 seconds (in case rounds are reset on another page)
setInterval(() => {
    const judgeName = document.getElementById("judgeName").value.trim().toUpperCase();
    if (judgeName) {
        updateRoundOptions(judgeName);
    }
}, 1000);

// Change language and update UI accordingly
function changeLanguage(lang) {
    currentLanguage = lang;
    document.getElementById("label-judgeName").textContent = translations[lang].judgeName;
    document.getElementById("label-color").textContent = translations[lang].selectResult;
    document.getElementById("label-round").textContent = translations[lang].round;
    document.getElementById("btn-submit").textContent = translations[lang].submit;
    // Also update the round options to use the new language labels if judgeName exists
    const judgeName = document.getElementById("judgeName").value.trim().toUpperCase();
    if (judgeName) {
        updateRoundOptions(judgeName);
    }
}

// Language selection event listener
document.getElementById("language").addEventListener("change", function () {
    changeLanguage(this.value);
});