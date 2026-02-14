document.getElementById("checkBtn").addEventListener("click", checkURL);

async function checkURL() {

    const url = document.getElementById("urlInput").value.trim();
    const resultCard = document.getElementById("resultCard");
    const statusText = document.getElementById("statusText");
    const riskScoreText = document.getElementById("riskScore");
    const detailsList = document.getElementById("detailsList");

    if (url === "") {
        alert("Please enter a URL");
        return;
    }

    resultCard.style.display = "block";
    resultCard.className = "result-card";
    statusText.innerText = "Analyzing...";
    riskScoreText.innerText = "";
    detailsList.innerHTML = "";

    let ruleScore = 0;
    let apiScore = 0;

    if (!url.startsWith("https://")) {
        ruleScore += 30;
        addDetail("❌ Not using secure HTTPS");
    } else {
        addDetail("✅ Using secure HTTPS");
    }

    if (url.includes("@")) {
        ruleScore += 20;
        addDetail("⚠ Contains @ symbol");
    }

    if (url.includes("-")) {
        ruleScore += 10;
        addDetail("⚠ Contains hyphen (-)");
    }

    const suspiciousWords = ["login", "verify", "bank", "secure", "update", "account"];
    suspiciousWords.forEach(word => {
        if (url.toLowerCase().includes(word)) {
            ruleScore += 10;
            addDetail("⚠ Suspicious keyword detected: " + word);
        }
    });

    if (url.length > 75) {
        ruleScore += 15;
        addDetail("⚠ Very long URL");
    }

    addDetail("🧠 Rule Engine Score: " + ruleScore);

    try {

        const response = await fetch("http://localhost:5000/api/check", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url: url })
        });

        const data = await response.json();

        if (data.success) {
            apiScore = data.riskScore;
            addDetail("🌐 Threat API Score: " + apiScore);
        } else {
            addDetail("⚠ API responded with error");
        }

    } catch (error) {

        apiScore = simulateThreatAPI(url);
        addDetail("🌐 Demo API Score: " + apiScore);

    }

    const totalScore = ruleScore + apiScore;

    riskScoreText.innerText = "Final Risk Score: " + totalScore;

    if (totalScore < 40) {
        statusText.innerText = "✅ Safe Link";
        resultCard.classList.add("safe");
    }
    else if (totalScore < 70) {
        statusText.innerText = "⚠ Medium Risk";
        resultCard.classList.add("medium");
    }
    else {
        statusText.innerText = "🚨 High Risk - Dangerous";
        resultCard.classList.add("high");
    }
}

function addDetail(text) {
    const li = document.createElement("li");
    li.innerText = text;
    document.getElementById("detailsList").appendChild(li);
}

function simulateThreatAPI(url) {

    let score = 0;

    if (url.includes("phishing") || url.includes("malware")) {
        score += 40;
    }

    if (url.includes("free")) {
        score += 15;
    }

    return score;
}