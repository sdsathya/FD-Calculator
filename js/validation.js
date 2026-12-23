    function validateDepositField(showError = true) {
        const raw = da_input.value.trim();
        const principal = parseIndianNumber(raw);
        let msg = "";

        if (!raw || Number.isNaN(principal)) {
            msg = "Enter deposit amount (₹5,000 – ₹2,99,99,999).";
        } else if (principal < FD_RULES.MIN_DEPOSIT) {
            msg = "Minimum retail FD deposit amount is ₹5,000.";
        } else if (principal > FD_RULES.MAX_DEPOSIT) {
            msg = "Retail FD limit is ₹2,99,99,999 (₹3 Cr+ requires Bulk FD).";
        }

        if (showError) setFieldError("da", msg);
        return msg === "";
    }

    function validateRateField(showError = true) {
        const raw = ir_input.value.trim();
        const rate = Number(raw);
        let msg = "";

        if (!raw || Number.isNaN(rate)) {
            msg = "Enter annual interest rate (2.50% – 15.00%).";
        } else if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
            msg = "Enter a valid rate with up to 2 decimal places (e.g. 7.10).";
        } else if (rate < FD_RULES.MIN_RATE) {
            msg = "Interest rate must be at least 2.50% p.a.";
        } else if (rate > FD_RULES.MAX_RATE) {
            msg = "Interest rate cannot exceed 15.00% p.a.";
        }

        if (showError) setFieldError("ir", msg);
        return msg === "";
    }

    function validateTenureField(showError = true) {
        const unit = selectedPeriod();
        const hasValidUnit = unit === "Year" || unit === "Month" || unit === "Days";
        const raw = input.value.trim();
        const tenure = Number(raw);
        let msg = "";

        if (!hasValidUnit) {
            msg = "Please select a tenure unit (Year, Month, or Days).";
        } else if (!raw || Number.isNaN(tenure) || !Number.isInteger(tenure) || tenure <= 0) {
            msg = `Enter tenure in whole ${unit.toLowerCase()}.`;
        } else if (unit === "Year" && (tenure < FD_RULES.MIN_YEARS || tenure > FD_RULES.MAX_YEARS)) {
            msg = "Yearly FD tenure must be between 1 and 10 years.";
        } else if (unit === "Month" && (tenure < FD_RULES.MIN_MONTHS || tenure > FD_RULES.MAX_MONTHS)) {
            msg = "Monthly FD tenure must be between 1 and 120 months.";
        } else if (unit === "Days" && tenure < FD_RULES.MIN_DAYS) {
            msg = "Minimum FD lock-in period per RBI guidelines is 7 days.";
        } else if (unit === "Days" && tenure > FD_RULES.MAX_DAYS) {
            msg = "Maximum FD tenure is 3,650 days (10 years).";
        }

        if (showError) setFieldError("tnr", msg);
        return msg === "";
    }

    da_input.addEventListener("input", function () {
        const cursorStart = this.selectionStart || 0;
        const digitsBeforeCursor = this.value.slice(0, cursorStart).replace(/\D/g, "").length;
        const digitsOnly = this.value.replace(/\D/g, "").slice(0, 8);
        const formatted = formatIndianDigits(digitsOnly);

        this.value = formatted;

        if (formatted) {
            let newPos = 0;
            let digitsSeen = 0;
            while (newPos < formatted.length && digitsSeen < digitsBeforeCursor) {
                if (/\d/.test(formatted[newPos])) {
                    digitsSeen++;
                }
                newPos++;
            }
            this.setSelectionRange(newPos, newPos);
        }

        if (touchedFields.da || hasSubmitted) {
            validateDepositField(true);
        } else {
            setFieldError("da", "");
        }
        renderGrowthChart();
    });

    da_input.addEventListener("blur", function () {
        touchedFields.da = true;
        validateDepositField(true);
    });

    ir_input.addEventListener("input", function () {
        let sanitized = this.value.replace(/[^0-9.]/g, "");
        const dotIndex = sanitized.indexOf(".");
        if (dotIndex !== -1) {
            const whole = sanitized.slice(0, dotIndex).slice(0, 2);
            const dec = sanitized.slice(dotIndex + 1).replace(/\./g, "").slice(0, 2);
            sanitized = `${whole}.${dec}`;
        } else {
            sanitized = sanitized.slice(0, 2);
        }
        this.value = sanitized;

        if (touchedFields.ir || hasSubmitted) {
            validateRateField(true);
        } else {
            setFieldError("ir", "");
        }
        renderGrowthChart();
    });

    ir_input.addEventListener("blur", function () {
        touchedFields.ir = true;
        validateRateField(true);
    });

    input.disabled = true;

    let maxLength = 2;

    input.addEventListener("input", function () {
        this.value = this.value.replace(/[^\d]/g, "");
        if (this.value.length > maxLength) {
            this.value = this.value.slice(0, maxLength);
        }
        if (touchedFields.tnr || hasSubmitted) {
            validateTenureField(true);
        } else {
            setFieldError("tnr", "");
        }
        renderGrowthChart();
    });

    input.addEventListener("blur", function () {
        touchedFields.tnr = true;
        validateTenureField(true);
    });

    // If user clicks or taps the disabled tenure box before picking Year/Month/Days, prompt them clearly
    document.getElementById("tenure-icon").addEventListener("click", () => {
        if (input.disabled) validateTenureField(true);
    });

    function year_selector() {
        period.innerText = "Year";
        input.disabled = false;
        input.value = "";
        input.placeholder = "1 – 10 years";
        tnrLimitHint.textContent = "1 – 10 yrs";
        maxLength = 2;
        touchedFields.tnr = false;
        setFieldError("tnr", "");
        input.focus();
        renderGrowthChart();
    }
    function month_selector() {
        period.innerText = "Month";
        input.disabled = false;
        input.value = "";
        input.placeholder = "1 – 120 months";
        tnrLimitHint.textContent = "1 – 120 mos";
        maxLength = 3;
        touchedFields.tnr = false;
        setFieldError("tnr", "");
        input.focus();
        renderGrowthChart();
    }

    function days_selector() {
        period.innerText = "Days";
        input.disabled = false;
        input.value = "";
        input.placeholder = "7 – 3650 days";
        tnrLimitHint.textContent = "7 – 3,650 days";
        maxLength = 4;
        touchedFields.tnr = false;
        setFieldError("tnr", "");
        input.focus();
        renderGrowthChart();
    }

    function validateFormInputs() {
        hasSubmitted = true;
        touchedFields.da = true;
        touchedFields.ir = true;
        touchedFields.tnr = true;

        const isDaValid = validateDepositField(true);
        const isIrValid = validateRateField(true);
        const isTnrValid = validateTenureField(true);

        if (!isDaValid) {
            da_input.focus();
        } else if (!isIrValid) {
            ir_input.focus();
        } else if (!isTnrValid && !input.disabled) {
            input.focus();
        }

        return isDaValid && isIrValid && isTnrValid;
    }
