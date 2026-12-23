    let fdChart;
    const da_input = document.getElementById("da-input");
    const ir_input = document.getElementById("ir-input");
    const input = document.getElementById("tnr-input");
    const period = document.getElementById("tps");
    const timePeriodBox = document.getElementById("time-period");
    const tnrLimitHint = document.getElementById("tnr-limit-hint");

    // Authentic Indian Bank / RBI Retail Term Deposit Limits
    const FD_RULES = {
        MIN_DEPOSIT: 5000,         // Standard minimum retail FD across SBI, HDFC, ICICI
        MAX_DEPOSIT: 29999999,     // Under ₹3 Crore retail/domestic FD cap (₹3 Cr+ is bulk deposit per RBI)
        MIN_RATE: 2.50,            // Minimum standard bank FD rate (% p.a.)
        MAX_RATE: 15.00,           // Maximum standard bank / NBFC FD rate (% p.a.)
        MIN_YEARS: 1,
        MAX_YEARS: 10,             // Standard maximum bank FD tenure (10 years)
        MIN_MONTHS: 1,
        MAX_MONTHS: 120,           // 10 years in months
        MIN_DAYS: 7,               // RBI mandated minimum 7-day lock-in for domestic FD
        MAX_DAYS: 3650             // 10 years in days
    };

    const touchedFields = { da: false, ir: false, tnr: false };
    let hasSubmitted = false;

    function parseIndianNumber(str) {
        if (str === null || str === undefined) return NaN;
        const cleaned = String(str).replace(/,/g, "").trim();
        if (!cleaned) return NaN;
        return Number(cleaned);
    }

    function formatIndianDigits(rawDigits) {
        if (!rawDigits) return "";
        const stripped = rawDigits.replace(/^0+(?=\d)/, "");
        const num = Number(stripped);
        if (Number.isNaN(num)) return "";
        return num.toLocaleString("en-IN");
    }

    function setFieldError(field, message) {
        const errorEl = document.getElementById(`${field}-error`);
        if (!errorEl) return;

        if (message) {
            errorEl.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i><span>${message}</span>`;
        } else {
            errorEl.innerHTML = "";
        }

        if (field === "da") {
            da_input.classList.toggle("input-invalid", Boolean(message));
            document.getElementById("rupee-icon").classList.toggle("icon-invalid", Boolean(message));
        } else if (field === "ir") {
            ir_input.classList.toggle("input-invalid", Boolean(message));
            document.getElementById("per-icon").classList.toggle("icon-invalid", Boolean(message));
        } else if (field === "tnr") {
            const unit = selectedPeriod();
            const hasValidUnit = unit === "Year" || unit === "Month" || unit === "Days";
            input.classList.toggle("input-invalid", Boolean(message) && hasValidUnit);
            document.getElementById("tenure-icon").classList.toggle("icon-invalid", Boolean(message));
            timePeriodBox.classList.toggle("input-invalid", Boolean(message) && !hasValidUnit);
        }
    }

    function clearAllErrors() {
        setFieldError("da", "");
        setFieldError("ir", "");
        setFieldError("tnr", "");
    }
