require("dotenv").config();

const express = require("express");
const { CosmosClient } = require("@azure/cosmos");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const client = new CosmosClient({
    endpoint: process.env.COSMOS_ENDPOINT,
    key: process.env.COSMOS_KEY
});

const container = client
    .database(process.env.COSMOS_DATABASE)
    .container(process.env.COSMOS_CONTAINER);

const locations = ["Dow's Lake", "Fifth Avenue", "NAC"];

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/api/health", async (req, res) => {
    try {
        await container.items
            .query("SELECT TOP 1 c.id FROM c")
            .fetchAll();

        res.json({
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        res.status(503).json({
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

// Get latest reading from each location
app.get("/api/latest", async (req, res) => {
    try {
        const results = await Promise.all(
            locations.map(async (location) => {
                const query = {
                    query: `
                        SELECT TOP 1 * FROM c
                        WHERE c.location = @location
                        ORDER BY c.timestamp DESC
                    `,
                    parameters: [
                        {
                            name: "@location",
                            value: location
                        }
                    ]
                };

                const { resources } = await container.items
                    .query(query, { partitionKey: location })
                    .fetchAll();

                return resources[0] || null;
            })
        );

        res.json(results.filter(Boolean));
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Failed to retrieve latest readings"
        });
    }
});

// Get historical data from the last hour
app.get("/api/history", async (req, res) => {
    try {
        const oneHourAgo = new Date(
            Date.now() - 60 * 60 * 1000
        ).toISOString();

        const query = {
            query: `
                SELECT * FROM c
                WHERE c.timestamp >= @startTime
                ORDER BY c.timestamp ASC
            `,
            parameters: [
                {
                    name: "@startTime",
                    value: oneHourAgo
                }
            ]
        };

        const { resources } = await container.items
            .query(query)
            .fetchAll();

        res.json(resources);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Failed to retrieve historical data"
        });
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Dashboard: http://localhost:${PORT}`);
});
