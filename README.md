# FD Calculator

A responsive Fixed Deposit Calculator with input validation, maturity calculation, investment breakdown, growth projection, PDF report generation and report sharing.

## Project structure

- `index.html` — page markup and external library imports.
- `css/style.css` — all page styles.
- `js/config.js` — shared constants, DOM references and common utilities.
- `js/validation.js` — input validation, formatting and tenure selection.
- `js/charts.js` — maturity breakdown and growth projection charts.
- `js/reports.js` — text report, PDF download and sharing.
- `js/calculator.js` — initialisation, reset and main FD calculation.

## Run locally

Open `index.html` in a modern browser. Internet access is required for the CDN-hosted Chart.js, ChartDataLabels, jsPDF and icon libraries.

## Calculation note

The calculator estimates maturity using quarterly compounding at the entered annual rate. Actual bank FD terms, tax and rounding may differ.
