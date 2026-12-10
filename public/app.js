const locations = ["Dow's Lake", "Fifth Avenue", "NAC"];

const colors = ["#16a34a", "#d97706", "#dc2626"];

let iceChart;
let temperatureChart;
let refreshing = false;

function formatNumber(value) {
    return typeof value === "number"
        ? value.toFixed(2)
        : "N/A";
}

function formatTime(timestamp) {
    return new Date(timestamp).toLocaleString("en-CA", {
        timeZone: "America/Toronto"
    });
}

function isStale(reading) {
    return !reading ||
        Date.now() - new Date(reading.timestamp).getTime()
        > 10 * 60 * 1000;
}

async function fetchData(endpoint) {
    const response = await fetch(endpoint);

    if (!response.ok) {
        throw new Error("API request failed");
    }

    return response.json();
}

function updateCards(data) {
    const container = document.getElementById("sensor-cards");

    container.innerHTML = locations.map(location => {
        const reading = data.find(
            item => item.location === location
        );

        if (!reading) {
            return `
                <article class="sensor-card">
                    <h2>${location}</h2>
                    <span class="badge unknown">No data</span>
                </article>
            `;
        }

        const status = ["Safe", "Caution", "Unsafe"]
            .includes(reading.safetyStatus)
            ? reading.safetyStatus
            : "Unknown";

        const statusClass = status.toLowerCase();

        return `
            <article class="sensor-card ${statusClass}">
                <h2>${location}</h2>

                <span class="badge ${statusClass}">
                    ${status}
                </span>

                ${isStale(reading)
                    ? '<p>Warning: outdated reading</p>'
                    : ''}

                <p class="metric-label">
                    Average Ice Thickness
                </p>

                <p class="metric-value">
                    ${formatNumber(reading.avgIceThickness)} cm
                </p>

                <p class="metric-label">
                    Average Surface Temperature
                </p>

                <p class="metric-value">
                    ${formatNumber(reading.avgSurfaceTemperature)} C
                </p>

                <div class="details">
                    <div>
                        Min Ice:
                        ${formatNumber(reading.minIceThickness)} cm
                    </div>
                    <div>
                        Max Ice:
                        ${formatNumber(reading.maxIceThickness)} cm
                    </div>
                    <div>
                        Min Surface Temp:
                        ${formatNumber(reading.minSurfaceTemperature)} C
                    </div>
                    <div>
                        Max Surface Temp:
                        ${formatNumber(reading.maxSurfaceTemperature)} C
                    </div>
                    <div>
                        Snow:
                        ${formatNumber(reading.maxSnowAccumulation)} cm
                    </div>
                    <div>
                        External Temp:
                        ${formatNumber(reading.avgExternalTemperature)} C
                    </div>
                    <div>
                        Readings:
                        ${formatNumber(reading.readingCount)}
                    </div>
                    <div>
                        Updated: ${formatTime(reading.timestamp)}
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function updateOverallStatus(data) {
    const element = document.getElementById("overall-status");

    let status = "Unknown";

    const complete = locations.every(location =>
        data.some(reading =>
            reading.location === location &&
            !isStale(reading)
        )
    );

    if (data.some(item =>
        !isStale(item) && item.safetyStatus === "Unsafe"
    )) {
        status = "Unsafe";
    } else if (complete) {
        if (data.some(item => item.safetyStatus === "Caution")) {
            status = "Caution";
        } else if (data.every(item => item.safetyStatus === "Safe")) {
            status = "Safe";
        }
    }

    element.textContent = status;
    element.className = `badge ${status.toLowerCase()}`;
}

function createChart(canvasId, history, field, label) {

    const timestamps = [...new Set(
        history.map(item => item.timestamp)
    )].sort();

    const labels = timestamps.map(timestamp =>
        new Date(timestamp).toLocaleTimeString("en-CA", {
            timeZone: "America/Toronto",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        })
    );

    const datasets = locations.map((location, index) => ({
        label: location,
        data: timestamps.map(timestamp => {
            const reading = history.find(item =>
                item.location === location &&
                item.timestamp === timestamp
            );

            return reading ? reading[field] : null;
        }),
        borderColor: colors[index],
        backgroundColor: colors[index],
        tension: 0.3,
        pointRadius: 4,
        borderWidth: 2,
        spanGaps: false
    }));

    return new Chart(document.getElementById(canvasId), {
        type: "line",
        data: {
            labels,
            datasets
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    title: {
                        display: true,
                        text: label
                    }
                }
            }
        }
    });
}

function updateCharts(history) {
    if (iceChart) iceChart.destroy();
    if (temperatureChart) temperatureChart.destroy();

    iceChart = createChart(
        "iceChart",
        history,
        "avgIceThickness",
        "Ice Thickness (cm)"
    );

    temperatureChart = createChart(
        "temperatureChart",
        history,
        "avgSurfaceTemperature",
        "Temperature (C)"
    );
}

async function refreshDashboard() {
    if (refreshing) return;

    refreshing = true;

    try {
        const [latest, history] = await Promise.all([
            fetchData("/api/latest"),
            fetchData("/api/history")
        ]);

        updateCards(latest);
        updateOverallStatus(latest);
        updateCharts(history);

        document.getElementById("connection-status")
            .textContent = "Connected to Azure Cosmos DB";

        document.getElementById("last-updated")
            .textContent = "Last refreshed: " +
                formatTime(new Date());

    } catch (error) {
        console.error(error);

        document.getElementById("connection-status")
            .textContent = "Unable to refresh dashboard";

        document.getElementById("overall-status")
            .textContent = "Unknown";

        document.getElementById("overall-status")
            .className = "badge unknown";

        document.getElementById("sensor-cards")
            .textContent = "Current readings unavailable.";

    } finally {
        refreshing = false;
    }
}

refreshDashboard();

setInterval(refreshDashboard, 30000);
