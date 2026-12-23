const timePeriodBox = document.getElementById("time-period");
const tpMenu = document.getElementById("tp");

if (timePeriodBox && tpMenu) {
    timePeriodBox.addEventListener("click", (e) => {
        if (window.innerWidth <= 768) {
            e.stopPropagation();
            tpMenu.classList.toggle("is-open");
        }
    });

    document.addEventListener("click", (e) => {
        if (!tpMenu.contains(e.target) && !timePeriodBox.contains(e.target)) {
            tpMenu.classList.remove("is-open");
        }
    });
}
    // Initialize an empty Growth Projection until the user enters valid values.
    window.addEventListener("load", renderGrowthChart);

    // Reset form fields, clear validation messages, and reset Growth Projection back to INR 0 state.
    document.getElementById("fd-form").addEventListener("reset", () => {
        setTimeout(() => {
            hasSubmitted = false;
            touchedFields.da = false;
            touchedFields.ir = false;
            touchedFields.tnr = false;
            clearAllErrors();
            period.innerHTML = 'Select Peroids <span>&#8964;</span>';
            input.disabled = true;
            input.placeholder = "Select unit first";
            tnrLimitHint.textContent = "7 days – 10 yrs";
            document.getElementById("maturity-amount").innerText = "00000000";
            document.getElementById("interest_earned").innerText = "00000000";
            if (fdChart) {
                fdChart.destroy();
                fdChart = null;
            }
            renderGrowthChart();
        }, 0);
    });


    function FD_Calculator() {
    if (!validateFormInputs()) {
        return;
    }

    let Deposite_Amount = parseIndianNumber(document.getElementById("da-input").value);
    let Interest_Rate = Number(document.getElementById("ir-input").value);
    let Tenure_Period = Number(document.getElementById("tnr-input").value);

    let period = selectedPeriod();

    let years;

    if (period === "Year") {
        years = Tenure_Period;
    }
    else if (period === "Month") {
        years = Tenure_Period / 12;
    }
    else if (period === "Days") {
        years = Tenure_Period / 365;
    }

    let maturity_amount = Math.round(
        Deposite_Amount *
        Math.pow((1 + (Interest_Rate / 400)), 4 * years)
    );

    let interest_earned = maturity_amount - Deposite_Amount;

    document.getElementById("maturity-amount").innerText = maturity_amount.toLocaleString("en-IN");
    document.getElementById("interest_earned").innerText = interest_earned.toLocaleString("en-IN");

    renderGrowthChart();



// PROFESSIONAL DOUGHNUT CHART

const ctx = document.getElementById("fdChart");

if (fdChart) {
    fdChart.destroy();
}

// Custom plugin for centre text
const centerText = {
    id: "centerText",

    afterDraw(chart) {
        const { ctx, chartArea } = chart;

        if (!chartArea) return;

        const x = (chartArea.left + chartArea.right) / 2;
        const y = (chartArea.top + chartArea.bottom) / 2;

        ctx.save();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.font = "500 12px Segoe UI";
        ctx.fillStyle = "#777777";
        ctx.fillText("Maturity Amount", x, y - 13);

        ctx.font = "bold 19px Segoe UI";
        ctx.fillStyle = "#1E2243";

        ctx.fillText(
            "₹" + maturity_amount.toLocaleString("en-IN"),
            x,
            y + 13
        );

        ctx.restore();
    }
};

fdChart = new Chart(ctx, {

    type: "doughnut",

    data: {

        labels: [
            "Principal Amount",
            "Interest Earned"
        ],

        datasets: [{

            data: [
                Deposite_Amount,
                interest_earned
            ],

            backgroundColor: [
                "#6347D1",
                "#22C55E"
            ],

            borderColor: "#ffffff",
            borderWidth: 4,
            hoverOffset: 10,
            borderRadius: 6
        }]
    },

    plugins: [centerText, ChartDataLabels],

    options: {

        responsive: true,
        maintainAspectRatio: false,

        cutout: "70%",

        animation: {
            animateRotate: true,
            animateScale: true,
            duration: 1200,
            easing: "easeOutQuart"
        },

        plugins: {

            legend: {
                position: "bottom",

                labels: {
                    usePointStyle: true,
                    pointStyle: "circle",
                    padding: 20,
                    color: "#35375A",
                    font: {
                        size: 12,
                        family: "Segoe UI",
                        weight: "600"
                    }
                }
            },

            tooltip: {

                backgroundColor: "#1E2243",
                padding: 12,
                cornerRadius: 8,

                callbacks: {

                    label: function(context) {

                        let value = context.raw;

                        let percentage =
                            (value / maturity_amount * 100).toFixed(2);

                        return " ₹" +
                            value.toLocaleString("en-IN") +
                            " (" + percentage + "%)";
                    }
                }
            },

            datalabels: {

                color: "#ffffff",

                font: {
                    weight: "bold",
                    size: 12
                },

                formatter: (value) => {

                    return (
                        (value / maturity_amount * 100).toFixed(1)
                        + "%"
                    );
                }
            }
        }
    }
});
}
