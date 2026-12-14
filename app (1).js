const API_URL = "https://power-watch-api.onrender.com";

/* =========================================================
   POWERWATCH - APP.JS
   Complete dashboard frontend
========================================================= */


/* =========================================================
   GLOBAL STATE
========================================================= */

let currentUser = null;

let powerIsOn = true;

let dashboardOutages = [];
let dashboardExpenses = [];
let dashboardDevices = [];

let analyticsPeriod = "7";


/* =========================================================
   DOM HELPERS
========================================================= */

const $ = (id) => document.getElementById(id);

const authScreen = $("authScreen");
const dashboardApp = $("dashboardApp");

const loginSection = $("loginSection");
const registerSection = $("registerSection");

const loginForm = $("loginForm");
const registerForm = $("registerForm");

const loginError = $("loginError");
const registerError = $("registerError");

const showRegister = $("showRegister");
const showLogin = $("showLogin");

const logoutBtn = $("logoutBtn");


/* =========================================================
   DASHBOARD ELEMENTS
========================================================= */

const powerCard = $("powerCard");
const powerStatus = $("powerStatus");
const powerSinceElement = $("powerSince");
const powerToggle = $("powerToggle");

const statPower = $("statPower");
const statOutage = $("statOutage");
const statCost = $("statCost");
const statDevices = $("statDevices");

const outageList = $("outageList");
const expenseList = $("expenseList");
const expenseTotal = $("expenseTotal");
const deviceGrid = $("deviceGrid");

const outageCount = $("outageCount");
const averageOutage = $("averageOutage");
const insightText = $("insightText");

const addOutageBtn = $("addOutageBtn");
const addExpenseBtn = $("addExpenseBtn");
const addDeviceBtn = $("addDeviceBtn");


/* =========================================================
   ANALYTICS ELEMENTS
========================================================= */

const analyticsFilters =
    document.querySelectorAll(".analytics-filter");

const analyticsOutageCount =
    $("analyticsOutageCount");

const analyticsOutageTime =
    $("analyticsOutageTime");

const analyticsAverage =
    $("analyticsAverage");

const analyticsExpenseCount =
    $("analyticsExpenseCount");

const analyticsOutageLabel =
    $("analyticsOutageLabel");

const analyticsExpenseLabel =
    $("analyticsExpenseLabel");

const outageChart =
    $("outageChart");

const outageChartEmpty =
    $("outageChartEmpty");

const expenseChart =
    $("expenseChart");

const expenseChartEmpty =
    $("expenseChartEmpty");

const outageChartTotal =
    $("outageChartTotal");

const expenseChartTotal =
    $("expenseChartTotal");

const analyticsInsightText =
    $("analyticsInsightText");


/* =========================================================
   MODAL
========================================================= */

const modal = $("modal");
const modalTitle = $("modalTitle");
const modalForm = $("modalForm");
const closeModal = $("closeModal");


/* =========================================================
   NAVIGATION
========================================================= */

const themeBtn = $("themeBtn");
const mobileThemeBtn = $("mobileThemeBtn");

const mobileMenuBtn = $("mobileMenuBtn");
const mobileMenu = $("mobileMenu");

const mobileLogoutBtn = $("mobileLogoutBtn");


/* =========================================================
   CURRENCY INFORMATION
========================================================= */

const currencyInfo = {

    NGN: {
        symbol: "₦",
        name: "Nigerian Naira"
    },

    USD: {
        symbol: "$",
        name: "US Dollar"
    },

    GBP: {
        symbol: "£",
        name: "British Pound"
    },

    EUR: {
        symbol: "€",
        name: "Euro"
    },

    CAD: {
        symbol: "CA$",
        name: "Canadian Dollar"
    },

    AUD: {
        symbol: "A$",
        name: "Australian Dollar"
    }

};


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    loadSavedTheme();

    setupAnalyticsFilters();

    restoreLogin();

});


/* =========================================================
   AUTHENTICATION
========================================================= */

function showLoginScreen() {

    authScreen?.classList.remove("hidden");

    dashboardApp?.classList.add("hidden");

    loginSection?.classList.remove("hidden");

    registerSection?.classList.add("hidden");

    if (loginError) {
        loginError.textContent = "";
    }

    if (registerError) {
        registerError.textContent = "";
    }

}


function showRegisterScreen() {

    authScreen?.classList.remove("hidden");

    dashboardApp?.classList.add("hidden");

    loginSection?.classList.add("hidden");

    registerSection?.classList.remove("hidden");

    if (loginError) {
        loginError.textContent = "";
    }

    if (registerError) {
        registerError.textContent = "";
    }

}


function showDashboard() {

    authScreen?.classList.add("hidden");

    dashboardApp?.classList.remove("hidden");

}


/* =========================================================
   REGISTER
========================================================= */

registerForm?.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (registerError) {
        registerError.textContent = "";
    }

    const name =
        $("registerName")?.value.trim();

    const email =
        $("registerEmail")?.value.trim();

    const password =
        $("registerPassword")?.value || "";


    if (!name || !email || !password) {

        if (registerError) {
            registerError.textContent =
                "Please complete all fields.";
        }

        return;
    }


    if (password.length < 6) {

        if (registerError) {
            registerError.textContent =
                "Password must contain at least 6 characters.";
        }

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/api/users`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            }
        );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            if (registerError) {
                registerError.textContent =
                    data.error ||
                    "Could not create account.";
            }

            return;
        }


        registerForm.reset();

        registerSection?.classList.add("hidden");

        loginSection?.classList.remove("hidden");

        if (loginError) {

            loginError.textContent =
                "Account created successfully. Please login.";

        }

    }

    catch (error) {

        console.error("Registration error:", error);

        if (registerError) {

            registerError.textContent =
                "Could not connect to the server.";

        }

    }

});


/* =========================================================
   LOGIN
========================================================= */

loginForm?.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (loginError) {
        loginError.textContent = "";
    }

    const email =
        $("loginEmail")?.value.trim();

    const password =
        $("loginPassword")?.value || "";


    if (!email || !password) {

        if (loginError) {

            loginError.textContent =
                "Please enter your email and password.";

        }

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/api/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            if (loginError) {

                loginError.textContent =
                    data.error ||
                    "Invalid email or password.";

            }

            return;
        }


        currentUser = data.user;


        localStorage.setItem(
            "powerwatchUser",
            JSON.stringify(currentUser)
        );


        loginForm.reset();

        showDashboard();

        await loadDashboard();

    }

    catch (error) {

        console.error("Login error:", error);

        if (loginError) {

            loginError.textContent =
                "Could not connect to the server.";

        }

    }

});


/* =========================================================
   AUTH SCREEN SWITCHING
========================================================= */

showRegister?.addEventListener(
    "click",
    showRegisterScreen
);

showLogin?.addEventListener(
    "click",
    showLoginScreen
);


/* =========================================================
   LOGOUT
========================================================= */

function logout() {

    currentUser = null;

    dashboardOutages = [];
    dashboardExpenses = [];
    dashboardDevices = [];

    localStorage.removeItem("powerwatchUser");

    closeMobileMenu();

    showLoginScreen();

}


logoutBtn?.addEventListener(
    "click",
    logout
);

mobileLogoutBtn?.addEventListener(
    "click",
    logout
);


/* =========================================================
   DASHBOARD LOADING
========================================================= */

async function loadDashboard() {

    if (!currentUser?.id) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/api/users/${currentUser.id}/dashboard`
        );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            console.error(
                data.error ||
                "Could not load dashboard."
            );

            return;
        }


        dashboardOutages =
            Array.isArray(data.outages)
                ? data.outages
                : [];


        dashboardExpenses =
            Array.isArray(data.expenses)
                ? data.expenses
                : [];


        dashboardDevices =
            Array.isArray(data.devices)
                ? data.devices
                : [];


        updatePowerStatus(data.power || {});

        updateOutages(dashboardOutages);

        updateExpenses(
            dashboardExpenses,
            data.statistics || {}
        );

        updateDevices(dashboardDevices);

        updateStatistics(
            data.statistics || {},
            dashboardExpenses,
            dashboardOutages
        );

        updateAnalytics();

    }

    catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

    }

}


/* =========================================================
   POWER STATUS
========================================================= */

function updatePowerStatus(power = {}) {

    powerIsOn =
        Boolean(power.powerOn);


    if (powerIsOn) {

        powerStatus &&
            (powerStatus.textContent = "Power is ON");


        if (powerSinceElement) {

            powerSinceElement.textContent =
                power.powerSince
                    ? `Power available since ${formatDateTime(power.powerSince)}`
                    : "Electricity currently available";

        }


        if (powerToggle) {

            powerToggle.textContent =
                "Power went OFF";

        }


        if (statPower) {

            statPower.textContent = "ON";

        }


        powerCard?.classList.remove("off");

    }

    else {

        powerStatus &&
            (powerStatus.textContent = "Power is OFF");


        if (powerSinceElement) {

            powerSinceElement.textContent =
                power.powerSince
                    ? `Power went off ${formatDateTime(power.powerSince)}`
                    : "Electricity unavailable";

        }


        if (powerToggle) {

            powerToggle.textContent =
                "Power came back ON";

        }


        if (statPower) {

            statPower.textContent = "OFF";

        }


        powerCard?.classList.add("off");

    }

}


/* =========================================================
   POWER TOGGLE
========================================================= */

powerToggle?.addEventListener(
    "click",
    togglePower
);


async function togglePower() {

    if (!currentUser) {
        return;
    }


    const newPowerState =
        !powerIsOn;


    const newPowerSince =
        new Date().toISOString();


    powerToggle.disabled = true;


    try {

        const response = await fetch(
            `${API_URL}/api/users/${currentUser.id}/power`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    powerOn:
                        newPowerState,

                    powerSince:
                        newPowerSince

                })
            }
        );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            alert(
                data.error ||
                "Could not update power status."
            );

            return;
        }


        updatePowerStatus(data);

    }

    catch (error) {

        console.error(
            "Power update error:",
            error
        );

        alert(
            "Could not connect to the server."
        );

    }

    finally {

        powerToggle.disabled = false;

    }

}


/* =========================================================
   OUTAGES
========================================================= */

function updateOutages(outages = []) {

    if (!outageList) {
        return;
    }


    outageList.innerHTML = "";


    if (!outages.length) {

        outageList.innerHTML = `
            <div class="empty">
                No outages recorded yet.
            </div>
        `;

        return;
    }


    outages.forEach((outage) => {

        const item =
            document.createElement("div");


        item.className =
            "list-item";


        item.innerHTML = `

            <div class="record-icon">
                ⚡
            </div>

            <div class="record-main">

                <strong>
                    Power outage
                </strong>

                <small>
                    ${escapeHTML(outage.date)}
                </small>

                ${
                    outage.note
                        ? `
                            <small>
                                ${escapeHTML(outage.note)}
                            </small>
                        `
                        : ""
                }

            </div>

            <div class="record-right">

                <strong>
                    ${Number(outage.minutes || 0)} min
                </strong>

                <button
                    type="button"
                    class="delete-btn"
                    onclick="deleteOutage(${Number(outage.id)})"
                >
                    Delete
                </button>

            </div>

        `;


        outageList.appendChild(item);

    });

}


/* =========================================================
   ADD OUTAGE
========================================================= */

addOutageBtn?.addEventListener(
    "click",
    () => openModal("Log outage", "outage")
);


/* =========================================================
   DELETE OUTAGE
========================================================= */

async function deleteOutage(id) {

    if (
        !confirm(
            "Are you sure you want to delete this outage record?"
        )
    ) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/outages/${id}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            alert(
                data.error ||
                "Could not delete outage."
            );

            return;
        }


        await loadDashboard();

    }

    catch (error) {

        console.error(
            "Delete outage error:",
            error
        );

        alert(
            "Could not connect to the server."
        );

    }

}


/* =========================================================
   EXPENSES
========================================================= */

function updateExpenses(
    expenses = [],
    statistics = {}
) {

    if (!expenseList) {
        return;
    }


    expenseList.innerHTML = "";


    const totals = {};


    expenses.forEach((expense) => {

        const currency =
            expense.currency || "NGN";


        const amount =
            Number(expense.amount || 0);


        totals[currency] =
            (totals[currency] || 0) +
            amount;


        const item =
            document.createElement("div");


        item.className =
            "list-item";


        item.innerHTML = `

            <div class="record-icon">
                💰
            </div>

            <div class="record-main">

                <strong>
                    ${escapeHTML(expense.name)}
                </strong>

                <small>
                    ${escapeHTML(expense.date)}
                </small>

                <small>
                    ${escapeHTML(currency)}
                </small>

            </div>

            <div class="record-right">

                <strong>
                    ${formatMoney(amount, currency)}
                </strong>

                <button
                    type="button"
                    class="delete-btn"
                    onclick="deleteExpense(${Number(expense.id)})"
                >
                    Delete
                </button>

            </div>

        `;


        expenseList.appendChild(item);

    });


    if (!expenses.length) {

        expenseList.innerHTML = `
            <div class="empty">
                No expenses recorded yet.
            </div>
        `;


        if (expenseTotal) {
            expenseTotal.textContent = "₦0.00";
        }

        updateCostStatistic(
            statistics,
            expenses
        );

        return;
    }


    const totalParts =
        Object.entries(totals)
            .map(
                ([currency, total]) =>
                    formatMoney(
                        total,
                        currency
                    )
            );


    if (expenseTotal) {

        expenseTotal.innerHTML =
            totalParts.join("<br>");

    }


    updateCostStatistic(
        statistics,
        expenses
    );

}


/* =========================================================
   COST STATISTIC
========================================================= */

function updateCostStatistic(
    statistics = {},
    expenses = []
) {

    if (!statCost) {
        return;
    }


    if (
        statistics.monthlyExpenseTotals &&
        Object.keys(
            statistics.monthlyExpenseTotals
        ).length
    ) {

        const parts =
            Object.entries(
                statistics.monthlyExpenseTotals
            )
            .map(
                ([currency, amount]) =>
                    formatMoney(
                        amount,
                        currency
                    )
            );


        statCost.innerHTML =
            parts.join("<br>");

        return;
    }


    const currentMonth =
        new Date().getMonth();

    const currentYear =
        new Date().getFullYear();


    const totals = {};


    expenses.forEach((expense) => {

        const date =
            parseRecordDate(expense.date);


        if (!date) {
            return;
        }


        if (
            date.getMonth() !== currentMonth ||
            date.getFullYear() !== currentYear
        ) {
            return;
        }


        const currency =
            expense.currency || "NGN";


        totals[currency] =
            (totals[currency] || 0) +
            Number(expense.amount || 0);

    });


    const parts =
        Object.entries(totals)
            .map(
                ([currency, amount]) =>
                    formatMoney(
                        amount,
                        currency
                    )
            );


    statCost.innerHTML =
        parts.length
            ? parts.join("<br>")
            : "₦0.00";

}


/* =========================================================
   ADD EXPENSE
========================================================= */

addExpenseBtn?.addEventListener(
    "click",
    () => openModal("Add expense", "expense")
);


/* =========================================================
   DELETE EXPENSE
========================================================= */

async function deleteExpense(id) {

    if (
        !confirm(
            "Are you sure you want to delete this expense?"
        )
    ) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/expenses/${id}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            alert(
                data.error ||
                "Could not delete expense."
            );

            return;
        }


        await loadDashboard();

    }

    catch (error) {

        console.error(
            "Delete expense error:",
            error
        );

        alert(
            "Could not connect to the server."
        );

    }

}


/* =========================================================
   DEVICES
========================================================= */

function updateDevices(devices = []) {

    if (!deviceGrid) {
        return;
    }


    deviceGrid.innerHTML = "";


    if (!devices.length) {

        deviceGrid.innerHTML = `
            <div class="empty">
                No devices recorded yet.
            </div>
        `;

        return;
    }


    devices.forEach((device) => {

        const item =
            document.createElement("div");


        item.className =
            "device";


        const battery =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(device.battery || 0)
                )
            );


        item.innerHTML = `

            <div class="device-top">

                <div class="device-icon">
                    ${escapeHTML(
                        device.icon || "🔌"
                    )}
                </div>

            </div>


            <h3>
                ${escapeHTML(device.name)}
            </h3>


            <p>
                Capacity:
                ${escapeHTML(
                    device.capacity ||
                    "Not specified"
                )}
            </p>


            <div class="battery">

                <span
                    style="width: ${battery}%"
                ></span>

            </div>


            <div class="battery-label">

                <span>
                    Battery
                </span>

                <span>
                    ${battery}%
                </span>

            </div>


            <button
                type="button"
                class="delete-btn device-delete-btn"
                onclick="deleteDevice(${Number(device.id)})"
            >
                🗑 Delete Device
            </button>

        `;


        deviceGrid.appendChild(item);

    });

}


/* =========================================================
   ADD DEVICE
========================================================= */

addDeviceBtn?.addEventListener(
    "click",
    () => openModal("Add device", "device")
);


/* =========================================================
   DELETE DEVICE
========================================================= */

async function deleteDevice(id) {

    if (
        !confirm(
            "Are you sure you want to delete this device?"
        )
    ) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/devices/${id}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            alert(
                data.error ||
                "Could not delete device."
            );

            return;
        }


        await loadDashboard();

    }

    catch (error) {

        console.error(
            "Delete device error:",
            error
        );

        alert(
            "Could not connect to the server."
        );

    }

}


/* =========================================================
   STATISTICS
========================================================= */

function updateStatistics(
    statistics = {},
    expenses = [],
    outages = []
) {

    const totalMinutes =
        Number(
            statistics.totalOutageMinutes || 0
        );


    const hours =
        Math.floor(totalMinutes / 60);


    const minutes =
        totalMinutes % 60;


    if (statOutage) {

        statOutage.textContent =
            `${hours}h ${minutes}m`;

    }


    if (statDevices) {

        statDevices.textContent =
            Number(
                statistics.deviceCount ??
                dashboardDevices.length
            );

    }


    const count =
        Number(
            statistics.outageCount ??
            outages.length
        );


    if (outageCount) {

        outageCount.textContent =
            count;

    }


    const average =
        count > 0
            ? Math.round(
                totalMinutes / count
            )
            : 0;


    if (averageOutage) {

        averageOutage.textContent =
            `${average}m`;

    }


    updateCostStatistic(
        statistics,
        expenses
    );


    generateInsights(
        statistics,
        expenses,
        outages,
        totalMinutes,
        average
    );

}


/* =========================================================
   DASHBOARD INSIGHTS
========================================================= */

function generateInsights(
    statistics,
    expenses,
    outages,
    totalMinutes,
    average
) {

    if (!insightText) {
        return;
    }


    if (
        outages.length === 0 &&
        expenses.length === 0
    ) {

        insightText.textContent =
            "Start recording outages and expenses. PowerWatch will analyze your electricity pattern and help you understand your power usage.";

        return;
    }


    if (
        outages.length > 0 &&
        expenses.length === 0
    ) {

        if (average >= 180) {

            insightText.textContent =
                `Your outages are lasting an average of ${formatDuration(average)}. Consider planning backup power for longer interruptions.`;

            return;
        }


        if (outages.length >= 5) {

            insightText.textContent =
                `You have recorded ${outages.length} outages. Your records can help you identify whether interruptions are becoming more frequent.`;

            return;
        }


        insightText.textContent =
            `You have recorded ${outages.length} outage${outages.length === 1 ? "" : "s"} totaling ${formatDuration(totalMinutes)}. Keep recording them to reveal your power pattern.`;

        return;
    }


    if (
        outages.length === 0 &&
        expenses.length > 0
    ) {

        insightText.textContent =
            `You have recorded ${expenses.length} power-related expense${expenses.length === 1 ? "" : "s"}. Keep tracking costs to understand how much backup power is affecting your budget.`;

        return;
    }


    const totalExpenses =
        calculateExpenseSummary(expenses);


    const currencies =
        Object.keys(totalExpenses);


    if (average >= 180) {

        insightText.textContent =
            `Your average outage is ${formatDuration(average)}. You have also recorded ${expenses.length} power expense${expenses.length === 1 ? "" : "s"}. Longer outages may be contributing to your backup-power costs.`;

        return;
    }


    if (outages.length >= 5) {

        insightText.textContent =
            `PowerWatch has recorded ${outages.length} outages totaling ${formatDuration(totalMinutes)}. You have also logged ${expenses.length} expense${expenses.length === 1 ? "" : "s"}. Your records are starting to reveal your electricity pattern.`;

        return;
    }


    if (currencies.length === 1) {

        const currency =
            currencies[0];


        insightText.textContent =
            `You have recorded ${outages.length} outage${outages.length === 1 ? "" : "s"} and ${expenses.length} power expense${expenses.length === 1 ? "" : "s"}, totaling ${formatMoney(totalExpenses[currency], currency)}. Keep tracking both to see how outages affect your costs.`;

        return;
    }


    insightText.textContent =
        `You have recorded ${outages.length} outages and ${expenses.length} power expenses across ${currencies.length} currencies. Continue tracking your records for a clearer picture of your power situation.`;

}


/* =========================================================
   EXPENSE SUMMARY
========================================================= */

function calculateExpenseSummary(expenses = []) {

    const totals = {};


    expenses.forEach((expense) => {

        const currency =
            expense.currency || "NGN";


        totals[currency] =
            (totals[currency] || 0) +
            Number(expense.amount || 0);

    });


    return totals;

}


/* =========================================================
   ANALYTICS FILTERS
========================================================= */

function setupAnalyticsFilters() {

    analyticsFilters.forEach((button) => {

        button.addEventListener(
            "click",
            () => {

                analyticsFilters.forEach(
                    (item) =>
                        item.classList.remove("active")
                );


                button.classList.add("active");


                analyticsPeriod =
                    button.dataset.period || "7";


                updateAnalytics();

            }
        );

    });

}


/* =========================================================
   ANALYTICS
========================================================= */

function updateAnalytics() {

    if (
        !analyticsOutageCount ||
        !analyticsExpenseCount
    ) {
        return;
    }


    const filteredOutages =
        filterRecordsByPeriod(
            dashboardOutages,
            analyticsPeriod
        );


    const filteredExpenses =
        filterRecordsByPeriod(
            dashboardExpenses,
            analyticsPeriod
        );


    const totalMinutes =
        filteredOutages.reduce(
            (total, outage) =>
                total +
                Number(outage.minutes || 0),
            0
        );


    const outageTotal =
        filteredOutages.length;


    const average =
        outageTotal > 0
            ? Math.round(
                totalMinutes /
                outageTotal
            )
            : 0;


    analyticsOutageCount.textContent =
        outageTotal;


    analyticsOutageTime.textContent =
        formatDurationShort(totalMinutes);


    analyticsAverage.textContent =
        formatDurationShort(average);


    analyticsExpenseCount.textContent =
        filteredExpenses.length;


    const periodName =
        getAnalyticsPeriodName(
            analyticsPeriod
        );


    if (analyticsOutageLabel) {

        analyticsOutageLabel.textContent =
            periodName;

    }


    if (analyticsExpenseLabel) {

        analyticsExpenseLabel.textContent =
            periodName;

    }


    updateOutageChart(filteredOutages);

    updateExpenseChart(filteredExpenses);

    generateAnalyticsInsight(
        filteredOutages,
        filteredExpenses,
        totalMinutes,
        average
    );

}


/* =========================================================
   FILTER RECORDS
========================================================= */

function filterRecordsByPeriod(
    records,
    period
) {

    if (!Array.isArray(records)) {
        return [];
    }


    if (period === "all") {
        return [...records];
    }


    const days =
        Number(period);


    if (!days || days <= 0) {
        return [...records];
    }


    const now =
        new Date();


    const start =
        new Date();


    start.setHours(
        0,
        0,
        0,
        0
    );


    start.setDate(
        start.getDate() -
        (days - 1)
    );


    return records.filter((record) => {

        const date =
            parseRecordDate(record.date);


        if (!date) {
            return false;
        }


        date.setHours(
            0,
            0,
            0,
            0
        );


        return (
            date >= start &&
            date <= now
        );

    });

}


/* =========================================================
   ANALYTICS PERIOD NAME
========================================================= */

function getAnalyticsPeriodName(period) {

    if (period === "7") {
        return "Last 7 days";
    }


    if (period === "30") {
        return "Last 30 days";
    }


    if (period === "90") {
        return "Last 90 days";
    }


    return "All recorded data";

}


/* =========================================================
   OUTAGE CHART
========================================================= */

function updateOutageChart(outages = []) {

    if (
        !outageChart ||
        !outageChartEmpty
    ) {
        return;
    }


    outageChart.innerHTML = "";


    if (!outages.length) {

        outageChart.classList.add("hidden");

        outageChartEmpty.classList.remove("hidden");

        if (outageChartTotal) {
            outageChartTotal.textContent =
                "0 outages";
        }

        return;
    }


    outageChart.classList.remove("hidden");

    outageChartEmpty.classList.add("hidden");


    if (outageChartTotal) {

        outageChartTotal.textContent =
            `${outages.length} outage${outages.length === 1 ? "" : "s"}`;

    }


    const grouped =
        groupOutagesByDate(outages);


    let entries =
        Object.entries(grouped);


    entries.sort(
        ([a], [b]) =>
            new Date(a) - new Date(b)
    );


    if (entries.length > 14) {

        entries =
            entries.slice(-14);

    }


    const values =
        entries.map(
            ([, value]) => value
        );


    const max =
        Math.max(...values, 1);


    entries.forEach(
        ([date, count]) => {

            const column =
                document.createElement("div");


            column.className =
                "bar-column";


            const value =
                document.createElement("span");


            value.className =
                "bar-value";


            value.textContent =
                count;


            const bar =
                document.createElement("div");


            bar.className =
                "bar";


            const height =
                Math.max(
                    5,
                    (count / max) * 145
                );


            bar.style.height =
                `${height}px`;


            bar.title =
                `${count} outage${count === 1 ? "" : "s"} on ${formatChartDate(date)}`;


            const label =
                document.createElement("span");


            label.className =
                "bar-label";


            label.textContent =
                formatChartDate(date);


            column.appendChild(value);

            column.appendChild(bar);

            column.appendChild(label);


            outageChart.appendChild(column);

        }
    );

}


/* =========================================================
   GROUP OUTAGES BY DATE
========================================================= */

function groupOutagesByDate(outages = []) {

    const grouped = {};


    outages.forEach((outage) => {

        const date =
            normalizeDateKey(outage.date);


        if (!date) {
            return;
        }


        grouped[date] =
            (grouped[date] || 0) + 1;

    });


    return grouped;

}


/* =========================================================
   EXPENSE CHART
========================================================= */

function updateExpenseChart(expenses = []) {

    if (
        !expenseChart ||
        !expenseChartEmpty
    ) {
        return;
    }


    expenseChart.innerHTML = "";


    if (!expenses.length) {

        expenseChart.classList.add("hidden");

        expenseChartEmpty.classList.remove("hidden");

        if (expenseChartTotal) {
            expenseChartTotal.textContent = "0";
        }

        return;
    }


    expenseChart.classList.remove("hidden");

    expenseChartEmpty.classList.add("hidden");


    const totals =
        calculateExpenseSummary(expenses);


    const entries =
        Object.entries(totals);


    if (expenseChartTotal) {

        expenseChartTotal.textContent =
            `${expenses.length} record${expenses.length === 1 ? "" : "s"}`;

    }


    const max =
        Math.max(
            ...entries.map(
                ([, amount]) =>
                    Number(amount)
            ),
            1
        );


    entries.forEach(
        ([currency, amount]) => {

            const row =
                document.createElement("div");


            row.className =
                "expense-row";


            const name =
                document.createElement("span");


            name.className =
                "expense-name";


            name.textContent =
                currencyInfo[currency]?.name ||
                currency;


            const progress =
                document.createElement("div");


            progress.className =
                "expense-progress";


            const progressBar =
                document.createElement("span");


            const percentage =
                (
                    Number(amount) /
                    max
                ) * 100;


            progressBar.style.width =
                `${Math.max(4, percentage)}%`;


            progress.appendChild(
                progressBar
            );


            const value =
                document.createElement("span");


            value.className =
                "expense-amount";


            value.textContent =
                formatMoney(
                    amount,
                    currency
                );


            row.appendChild(name);

            row.appendChild(progress);

            row.appendChild(value);


            expenseChart.appendChild(row);

        }
    );

}


/* =========================================================
   ANALYTICS INSIGHTS
========================================================= */

function generateAnalyticsInsight(
    outages,
    expenses,
    totalMinutes,
    average
) {

    if (!analyticsInsightText) {
        return;
    }


    if (
        outages.length === 0 &&
        expenses.length === 0
    ) {

        analyticsInsightText.textContent =
            "There is not enough data for this period yet. Record outages and expenses and PowerWatch will analyze them for you.";

        return;
    }


    if (
        outages.length > 0 &&
        expenses.length === 0
    ) {

        if (average >= 180) {

            analyticsInsightText.textContent =
                `Your average outage during this period is ${formatDuration(average)}. Longer interruptions may require more backup-power planning.`;

            return;
        }


        analyticsInsightText.textContent =
            `You recorded ${outages.length} outage${outages.length === 1 ? "" : "s"} totaling ${formatDuration(totalMinutes)} during this period.`;

        return;
    }


    if (
        outages.length === 0 &&
        expenses.length > 0
    ) {

        const totals =
            calculateExpenseSummary(expenses);


        const currencies =
            Object.keys(totals);


        if (currencies.length === 1) {

            const currency =
                currencies[0];


            analyticsInsightText.textContent =
                `You recorded ${expenses.length} expense${expenses.length === 1 ? "" : "s"} totaling ${formatMoney(totals[currency], currency)} during this period.`;

        }

        else {

            analyticsInsightText.textContent =
                `You recorded ${expenses.length} expenses across ${currencies.length} currencies. Keep tracking them to understand your backup-power spending.`;

        }

        return;
    }


    const expenseTotals =
        calculateExpenseSummary(expenses);


    const currencies =
        Object.keys(expenseTotals);


    if (average >= 180) {

        analyticsInsightText.textContent =
            `Outages averaged ${formatDuration(average)} during this period. You also recorded ${expenses.length} power expense${expenses.length === 1 ? "" : "s"}, so longer interruptions may be influencing your backup-power costs.`;

        return;
    }


    if (currencies.length === 1) {

        const currency =
            currencies[0];


        analyticsInsightText.textContent =
            `You recorded ${outages.length} outages totaling ${formatDuration(totalMinutes)} and ${expenses.length} expenses totaling ${formatMoney(expenseTotals[currency], currency)}.`;

        return;
    }


    analyticsInsightText.textContent =
        `You recorded ${outages.length} outages totaling ${formatDuration(totalMinutes)} and ${expenses.length} expenses across ${currencies.length} currencies.`;

}


/* =========================================================
   MODAL
========================================================= */

function openModal(title, type) {

    if (!modal || !modalForm) {
        return;
    }


    modal.classList.remove("hidden");


    if (modalTitle) {
        modalTitle.textContent = title;
    }


    modalForm.dataset.type = type;


    if (type === "outage") {

        modalForm.innerHTML = `

            <label for="recordDate">
                Date
            </label>

            <input
                type="date"
                id="recordDate"
                required
            >

            <label for="recordMinutes">
                Duration (minutes)
            </label>

            <input
                type="number"
                id="recordMinutes"
                min="1"
                placeholder="e.g. 120"
                required
            >

            <label for="recordNote">
                Note
            </label>

            <input
                type="text"
                id="recordNote"
                maxlength="200"
                placeholder="Optional note"
            >

            <button
                type="submit"
                class="primary-btn"
            >
                Save outage
            </button>

        `;

    }


    if (type === "expense") {

        modalForm.innerHTML = `

            <label for="recordName">
                Expense name
            </label>

            <input
                type="text"
                id="recordName"
                placeholder="e.g. Generator fuel"
                maxlength="100"
                required
            >

            <label for="recordAmount">
                Amount
            </label>

            <input
                type="number"
                id="recordAmount"
                min="0"
                step="0.01"
                placeholder="e.g. 5000"
                required
            >

            <label for="recordCurrency">
                Currency
            </label>

            <select
                id="recordCurrency"
                required
            >

                <option value="NGN">
                    🇳🇬 ₦ — Nigerian Naira
                </option>

                <option value="USD">
                    🇺🇸 $ — US Dollar
                </option>

                <option value="GBP">
                    🇬🇧 £ — British Pound
                </option>

                <option value="EUR">
                    🇪🇺 € — Euro
                </option>

                <option value="CAD">
                    🇨🇦 CA$ — Canadian Dollar
                </option>

                <option value="AUD">
                    🇦🇺 A$ — Australian Dollar
                </option>

            </select>

            <label for="recordDate">
                Date
            </label>

            <input
                type="date"
                id="recordDate"
                required
            >

            <button
                type="submit"
                class="primary-btn"
            >
                Save expense
            </button>

        `;

    }


    if (type === "device") {

        modalForm.innerHTML = `

            <label for="recordName">
                Device name
            </label>

            <input
                type="text"
                id="recordName"
                placeholder="e.g. Laptop"
                maxlength="100"
                required
            >

            <label for="recordIcon">
                Icon
            </label>

            <input
                type="text"
                id="recordIcon"
                value="🔌"
                maxlength="5"
            >

            <label for="recordBattery">
                Battery percentage
            </label>

            <input
                type="number"
                id="recordBattery"
                min="0"
                max="100"
                value="100"
                required
            >

            <label for="recordCapacity">
                Capacity
            </label>

            <input
                type="text"
                id="recordCapacity"
                placeholder="e.g. 500 Wh"
                maxlength="50"
            >

            <button
                type="submit"
                class="primary-btn"
            >
                Save device
            </button>

        `;

    }


    const dateInput =
        $("recordDate");


    if (dateInput) {

        dateInput.value =
            getLocalDateString();

    }

}


/* =========================================================
   CLOSE MODAL
========================================================= */

function hideModal() {

    modal?.classList.add("hidden");

}


closeModal?.addEventListener(
    "click",
    hideModal
);


modal?.addEventListener(
    "click",
    (event) => {

        if (event.target === modal) {
            hideModal();
        }

    }
);


/* =========================================================
   ESC KEY - CLOSE MODAL / MOBILE MENU
========================================================= */

document.addEventListener(
    "keydown",
    (event) => {

        if (event.key !== "Escape") {
            return;
        }


        hideModal();

        closeMobileMenu();

    }
);


/* =========================================================
   SAVE MODAL RECORD
========================================================= */

modalForm?.addEventListener(
    "submit",
    saveModalRecord
);


async function saveModalRecord(event) {

    event.preventDefault();


    if (!currentUser) {
        return;
    }


    const type =
        modalForm.dataset.type;


    let url = "";

    let body = {};


    /* -----------------------------------------------------
       OUTAGE
    ----------------------------------------------------- */

    if (type === "outage") {

        const date =
            $("recordDate")?.value;


        const minutes =
            Number(
                $("recordMinutes")?.value
            );


        const note =
            $("recordNote")?.value.trim();


        if (
            !date ||
            !Number.isFinite(minutes) ||
            minutes <= 0
        ) {

            alert(
                "Please enter a valid outage date and duration."
            );

            return;
        }


        url =
            `${API_URL}/api/users/${currentUser.id}/outages`;


        body = {
            date,
            minutes,
            note
        };

    }


    /* -----------------------------------------------------
       EXPENSE
    ----------------------------------------------------- */

    if (type === "expense") {

        const name =
            $("recordName")?.value.trim();


        const amount =
            Number(
                $("recordAmount")?.value
            );


        const currency =
            $("recordCurrency")?.value;


        const date =
            $("recordDate")?.value;


        if (
            !name ||
            !date ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            !currency
        ) {

            alert(
                "Please enter valid expense information."
            );

            return;
        }


        url =
            `${API_URL}/api/users/${currentUser.id}/expenses`;


        body = {

            name,
            amount,
            currency,
            date

        };

    }


    /* -----------------------------------------------------
       DEVICE
    ----------------------------------------------------- */

    if (type === "device") {

        const name =
            $("recordName")?.value.trim();


        const icon =
            $("recordIcon")?.value.trim();


        const battery =
            Number(
                $("recordBattery")?.value
            );


        const capacity =
            $("recordCapacity")?.value.trim();


        if (
            !name ||
            !Number.isFinite(battery) ||
            battery < 0 ||
            battery > 100
        ) {

            alert(
                "Please enter valid device information."
            );

            return;
        }


        url =
            `${API_URL}/api/users/${currentUser.id}/devices`;


        body = {

            name,

            icon:
                icon || "🔌",

            battery,

            capacity

        };

    }


    if (!url) {

        console.error(
            "Unknown modal type:",
            type
        );

        return;
    }


    const submitButton =
        modalForm.querySelector(
            'button[type="submit"]'
        );


    if (submitButton) {

        submitButton.disabled = true;

        submitButton.textContent =
            "Saving...";

    }


    try {

        const response =
            await fetch(
                url,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(body)
                }
            );


        const data =
            await getResponseData(response);


        if (!response.ok) {

            alert(
                data.error ||
                "Could not save record."
            );

            return;
        }


        hideModal();

        modalForm.reset();

        await loadDashboard();

    }

    catch (error) {

        console.error(
            "Save record error:",
            error
        );

        alert(
            "Could not connect to the server."
        );

    }

    finally {

        if (submitButton) {

            submitButton.disabled = false;

            submitButton.textContent =
                getSubmitButtonText(type);

        }

    }

}


/* =========================================================
   MOBILE MENU
========================================================= */

function openMobileMenu() {

    if (!mobileMenu) {
        return;
    }


    mobileMenu.classList.add("active");


    mobileMenuBtn?.setAttribute(
        "aria-expanded",
        "true"
    );

}


function closeMobileMenu() {

    if (!mobileMenu) {
        return;
    }


    mobileMenu.classList.remove("active");


    mobileMenuBtn?.setAttribute(
        "aria-expanded",
        "false"
    );

}


mobileMenuBtn?.addEventListener(
    "click",
    () => {

        const isOpen =
            mobileMenu?.classList.contains("active");


        if (isOpen) {

            closeMobileMenu();

        }

        else {

            openMobileMenu();

        }

    }
);


mobileMenu?.querySelectorAll("a")
    .forEach((link) => {

        link.addEventListener(
            "click",
            closeMobileMenu
        );

    });


/* =========================================================
   THEME
========================================================= */

function applyTheme(theme) {

    const dark =
        theme === "dark";


    document.body.classList.toggle(
        "dark",
        dark
    );


    updateThemeButtons(dark);


    localStorage.setItem(
        "powerwatchTheme",
        dark
            ? "dark"
            : "light"
    );

}


function updateThemeButtons(dark) {

    if (themeBtn) {

        themeBtn.textContent =
            dark
                ? "☀️"
                : "🌙";


        themeBtn.setAttribute(
            "aria-label",
            dark
                ? "Switch to light mode"
                : "Switch to dark mode"
        );

    }


    if (mobileThemeBtn) {

        mobileThemeBtn.textContent =
            dark
                ? "☀️ Light mode"
                : "🌙 Dark mode";

    }

}


function toggleTheme() {

    const isDark =
        document.body.classList.contains("dark");


    applyTheme(
        isDark
            ? "light"
            : "dark"
    );

}


themeBtn?.addEventListener(
    "click",
    toggleTheme
);


mobileThemeBtn?.addEventListener(
    "click",
    toggleTheme
);


/* =========================================================
   LOAD SAVED THEME
========================================================= */

function loadSavedTheme() {

    const savedTheme =
        localStorage.getItem(
            "powerwatchTheme"
        );


    applyTheme(
        savedTheme === "dark"
            ? "dark"
            : "light"
    );

}


/* =========================================================
   RESTORE LOGIN
========================================================= */

function restoreLogin() {

    const savedUser =
        localStorage.getItem(
            "powerwatchUser"
        );


    if (!savedUser) {

        showLoginScreen();

        return;
    }


    try {

        currentUser =
            JSON.parse(savedUser);


        if (
            !currentUser ||
            !currentUser.id
        ) {

            throw new Error(
                "Invalid saved user"
            );

        }


        showDashboard();

        loadDashboard();

    }

    catch (error) {

        console.error(
            "Restore login error:",
            error
        );


        localStorage.removeItem(
            "powerwatchUser"
        );


        currentUser = null;


        showLoginScreen();

    }

}


/* =========================================================
   MONEY FORMATTING
========================================================= */

function formatMoney(
    amount,
    currency
) {

    const info =
        currencyInfo[currency] ||
        currencyInfo.NGN;


    const numericAmount =
        Number(amount || 0);


    return `${info.symbol}${numericAmount.toLocaleString(
        undefined,
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    )}`;

}


/* =========================================================
   DURATION FORMATTING
========================================================= */

function formatDuration(minutes) {

    const total =
        Math.max(
            0,
            Math.round(
                Number(minutes || 0)
            )
        );


    const hours =
        Math.floor(total / 60);


    const mins =
        total % 60;


    if (hours === 0) {

        return `${mins} minute${mins === 1 ? "" : "s"}`;

    }


    if (mins === 0) {

        return `${hours} hour${hours === 1 ? "" : "s"}`;

    }


    return `${hours}h ${mins}m`;

}


/* =========================================================
   SHORT DURATION
========================================================= */

function formatDurationShort(minutes) {

    const total =
        Math.max(
            0,
            Math.round(
                Number(minutes || 0)
            )
        );


    const hours =
        Math.floor(total / 60);


    const mins =
        total % 60;


    if (hours === 0) {
        return `${mins}m`;
    }


    if (mins === 0) {
        return `${hours}h`;
    }


    return `${hours}h ${mins}m`;

}


/* =========================================================
   DATE/TIME
========================================================= */

function formatDateTime(value) {

    if (!value) {
        return "";
    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return String(value);

    }


    return date.toLocaleString();

}


/* =========================================================
   RECORD DATE PARSING
========================================================= */

function parseRecordDate(value) {

    if (!value) {
        return null;
    }


    const match =
        String(value).match(
            /^(\d{4})-(\d{2})-(\d{2})/
        );


    if (match) {

        const year =
            Number(match[1]);


        const month =
            Number(match[2]) - 1;


        const day =
            Number(match[3]);


        return new Date(
            year,
            month,
            day
        );

    }


    const date =
        new Date(value);


    return Number.isNaN(
        date.getTime()
    )
        ? null
        : date;

}


/* =========================================================
   NORMALIZE DATE
========================================================= */

function normalizeDateKey(value) {

    const date =
        parseRecordDate(value);


    if (!date) {
        return "";
    }


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            date.getDate()
        ).padStart(2, "0");


    return `${year}-${month}-${day}`;

}


/* =========================================================
   CHART DATE
========================================================= */

function formatChartDate(value) {

    const date =
        parseRecordDate(value);


    if (!date) {
        return String(value ?? "");
    }


    return date.toLocaleDateString(
        undefined,
        {
            month: "short",
            day: "numeric"
        }
    );

}


/* =========================================================
   LOCAL DATE
========================================================= */

function getLocalDateString() {

    const date =
        new Date();


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            date.getDate()
        ).padStart(2, "0");


    return `${year}-${month}-${day}`;

}


/* =========================================================
   MODAL BUTTON TEXT
========================================================= */

function getSubmitButtonText(type) {

    if (type === "outage") {
        return "Save outage";
    }


    if (type === "expense") {
        return "Save expense";
    }


    if (type === "device") {
        return "Save device";
    }


    return "Save";

}


/* =========================================================
   SAFE HTML
========================================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


/* =========================================================
   RESPONSE HANDLER
========================================================= */

async function getResponseData(response) {

    const contentType =
        response.headers.get(
            "content-type"
        );


    if (
        contentType &&
        contentType.includes(
            "application/json"
        )
    ) {

        try {

            return await response.json();

        }

        catch {

            return {
                error:
                    "Invalid JSON response from server."
            };

        }

    }


    const text =
        await response.text();


    return {

        error:
            text ||
            "Unexpected server response."

    };

}


/* =========================================================
   EXPOSE INLINE FUNCTIONS
========================================================= */

window.deleteOutage =
    deleteOutage;

window.deleteExpense =
    deleteExpense;

window.deleteDevice =
    deleteDevice;

window.openModal =
    openModal;

