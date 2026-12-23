    let growthChart;
    let latestReport = null;

    function selectedPeriod() {
        return document.getElementById("tps").innerText.trim();
    }

    function getProjectionInputs() {
        const principal = parseIndianNumber(da_input.value);
        const rate = Number(ir_input.value);
        const tenureValue = Number(input.value);
        const unit = selectedPeriod();
        const hasValidUnit = unit === "Year" || unit === "Month" || unit === "Days";
        const isWithinLimits =
            principal >= FD_RULES.MIN_DEPOSIT && principal <= FD_RULES.MAX_DEPOSIT &&
            rate >= FD_RULES.MIN_RATE && rate <= FD_RULES.MAX_RATE &&
            /^\d+(\.\d{1,2})?$/.test(ir_input.value.trim()) &&
            Number.isInteger(tenureValue) && tenureValue > 0 &&
            ((unit === "Year" && tenureValue >= FD_RULES.MIN_YEARS && tenureValue <= FD_RULES.MAX_YEARS) ||
             (unit === "Month" && tenureValue >= FD_RULES.MIN_MONTHS && tenureValue <= FD_RULES.MAX_MONTHS) ||
             (unit === "Days" && tenureValue >= FD_RULES.MIN_DAYS && tenureValue <= FD_RULES.MAX_DAYS));
        const isValid = hasValidUnit && !Number.isNaN(principal) && isWithinLimits;
        const years = unit === "Month" ? tenureValue / 12 :
                      unit === "Days" ? tenureValue / 365 : tenureValue;
        return { principal, rate, tenureValue, unit, years, isValid };
    }

    function formatRupees(value) {
        return "INR " + Math.round(value).toLocaleString("en-IN");
    }

    function buildProjection() {
        const { principal, rate, tenureValue, unit, years, isValid } = getProjectionInputs();
        const label = unit === "Month" ? "Month" : unit === "Days" ? "Day" : "Year";

        if (!isValid) {
            latestReport = {
                principal: 0,
                rate: 0,
                tenureValue: 0,
                unit: unit === "Year" || unit === "Month" || unit === "Days" ? unit : "Year",
                years: 0,
                maturity: 0,
                interest: 0,
                points: [],
                isValid: false
            };
            return { points: [], label, isValid: false };
        }

        const periodsPerYear = 4; // Same quarterly-compounding method as the FD calculator.
        const maturity = principal * Math.pow(1 + rate / 400, periodsPerYear * years);
        const points = [];
        let count;

        if (unit === "Month") {
            count = Math.max(1, Math.min(tenureValue, 120));
        } else if (unit === "Days") {
            count = Math.max(1, Math.min(tenureValue, 365));
        } else {
            count = Math.max(1, Math.min(tenureValue, 50));
        }

        for (let i = 0; i <= count; i++) {
            const elapsedYears = unit === "Month" ? Math.min(i, tenureValue) / 12 :
                                 unit === "Days" ? Math.min(i, tenureValue) / 365 : i;
            const amount = principal * Math.pow(1 + rate / 400, periodsPerYear * elapsedYears);
            const tick = unit === "Month" ? `Month ${i}` :
                         unit === "Days" ? `Day ${i}` : `Year ${i}`;
            points.push({ label: tick, amount: Math.round(amount) });
        }

        latestReport = {
            principal, rate, tenureValue, unit, years,
            maturity: Math.round(maturity),
            interest: Math.round(maturity - principal),
            points,
            isValid: true
        };
        return { points, label, isValid: true };
    }

    function renderGrowthChart() {
        const { points, label, isValid } = buildProjection();
        const unit = selectedPeriod();
        const unitTag = unit === "Days" ? "DAILY" : unit === "Month" ? "MONTHLY" : unit === "Year" ? "YEARLY" : "SELECT PERIOD";

        document.getElementById("growth-unit-tag").textContent = unitTag;

        if (!isValid) {
            document.getElementById("growth-subtitle").textContent =
                "Enter deposit, rate & tenure to view projection";
            document.getElementById("growth-principal").textContent = "INR 0";
            document.getElementById("growth-interest").textContent = "INR 0";
            document.getElementById("growth-maturity").textContent = "INR 0";
            document.getElementById("growth-range-label").textContent =
                "Enter deposit, rate & tenure to view projection";
        } else {
            document.getElementById("growth-subtitle").textContent =
                `Your deposit growth over time · ${label.toLowerCase()}-wise view`;
            document.getElementById("growth-principal").textContent = formatRupees(latestReport.principal);
            document.getElementById("growth-interest").textContent = formatRupees(latestReport.interest);
            document.getElementById("growth-maturity").textContent = formatRupees(latestReport.maturity);
            document.getElementById("growth-range-label").textContent =
                `${latestReport.rate}% p.a. · Quarterly compounding`;
        }

        const ctx = document.getElementById("growthChart");
        if (growthChart) growthChart.destroy();

        const gradient = ctx.getContext("2d").createLinearGradient(0, 0, 0, 210);
        gradient.addColorStop(0, "rgba(99,71,209,.23)");
        gradient.addColorStop(1, "rgba(99,71,209,.015)");

        growthChart = new Chart(ctx, {
            type: "line",
            data: {
                labels: isValid ? points.map(p => p.label) : [],
                datasets: [{
                    label: "Projected balance",
                    data: isValid ? points.map(p => p.amount) : [],
                    borderColor: "#7054D8",
                    backgroundColor: gradient,
                    fill: true,
                    tension: .38,
                    borderWidth: 2.7,
                    pointRadius: !isValid ? 0 : (points.length > 18 ? 2 : 3.5),
                    pointHoverRadius: 6,
                    pointHitRadius: 12,
                    pointBackgroundColor: "#fff",
                    pointHoverBackgroundColor: "#7054D8",
                    pointBorderColor: "#7054D8",
                    pointHoverBorderColor: "#fff",
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                events: ["mousemove", "mouseout", "click", "touchstart", "touchmove"],
                interaction: { intersect: false, mode: "index" },
                hover: { intersect: false, mode: "index" },
                layout: { padding: { top: 5, right: 8, left: 0, bottom: 0 } },
                plugins: {
                    datalabels: { display: false },
                    legend: { display: false },
                    tooltip: {
                        enabled: isValid,
                        mode: "index",
                        intersect: false,
                        backgroundColor: "#222044",
                        padding: 11,
                        displayColors: false,
                        titleFont: { family: "Segoe UI", size: 11, weight: "600" },
                        bodyFont: { family: "Segoe UI", size: 11 },
                        callbacks: { label: c => " " + formatRupees(c.raw) }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        border: { display: false },
                        ticks: { color: "#9291a2", maxTicksLimit: 7, maxRotation: 0, font: { size: 9 } }
                    },
                    y: {
                        beginAtZero: !isValid,
                        grid: { color: "rgba(30,34,67,.065)", drawTicks: false },
                        border: { display: false, dash: [3, 4] },
                        ticks: {
                            color: "#9291a2", maxTicksLimit: 5, padding: 8,
                            font: { size: 9 },
                            callback: value => value >= 100000
                                ? "₹" + (value / 100000).toFixed(1) + "L"
                                : "₹" + Number(value).toLocaleString("en-IN")
                        }
                    }
                }
            }
        });
    }
