# Rideau Canal Monitoring Dashboard

## Student Information

- Name: Henok Abraha
- Student ID: 41292622
- Course: CST8916
- Semester: Fall 2026
- Institution: Algonquin College

## 1. Overview

This web dashboard displays simulated ice and weather conditions at three locations on the Rideau Canal Skateway.

The application retrieves aggregated sensor data from Azure Cosmos DB using a Node.js and Express REST API.

The dashboard displays current readings, safety status and historical trends.

This application is an educational simulation and does not provide official skating safety information.

## 2. Technologies Used

- Node.js 22
- Express.js
- Azure Cosmos DB SDK
- HTML
- CSS
- JavaScript
- Chart.js
- dotenv
- Azure App Service
- GitHub Actions

## 3. Architecture

Azure IoT Hub receives sensor readings from the Python simulator.

Azure Stream Analytics processes the readings using 5-minute aggregation windows and stores the results in Azure Cosmos DB.

The Express backend retrieves the processed data from Cosmos DB and provides REST API endpoints to the frontend.

Chart.js is used to visualize historical sensor readings.

## 4. Prerequisites

- Node.js 22
- npm
- Git
- Azure subscription
- Azure Cosmos DB account
- Configured Stream Analytics pipeline

## 5. Installation

Clone the repository:

```bash
git clone https://github.com/Henok-Abraha/rideau-canal-dashboard.git

cd rideau-canal-dashboard
```

Install dependencies:

```bash
npm ci
```

## 6. Configuration

Create an environment file:

```bash
cp .env.example .env
```

Configure the following environment variables:

```env
COSMOS_ENDPOINT=""
COSMOS_KEY=""
COSMOS_DATABASE="RideauCanalDB"
COSMOS_CONTAINER="SensorAggregations"
PORT=3000
```

Replace the empty values with the actual Cosmos DB endpoint and primary read-only key.

The .env file must not be uploaded to GitHub.

## 7. Running Locally

Start the application:

```bash
npm start
```

Open the dashboard:

http://localhost:3000

Run JavaScript syntax checks:

```bash
npm test
```

## 8. Project Structure

```text
rideau-canal-dashboard/
 .github/workflows/
 server.js
 package.json
 package-lock.json
 .env.example
 .gitignore
 README.md
 public/
    index.html
    styles.css
    app.js
 docs/
     api-documentation.md
```

### server.js

Contains the Express server, Cosmos DB connection and REST API endpoints.

### index.html

Defines the dashboard layout, sensor cards, system status and chart containers.

### styles.css

Provides dashboard styling, responsive layout and safety status colors.

### app.js

Retrieves data from the backend, updates sensor cards, calculates the overall system status and creates historical charts.

The dashboard automatically refreshes every 30 seconds.

## 9. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Checks application and database connectivity |
| GET | /api/latest | Returns the latest aggregation for each location |
| GET | /api/history | Returns historical readings from the last hour |

### Health Check

```bash
curl http://localhost:3000/api/health
```

Successful response:

```json
{
  "status": "healthy",
  "database": "connected"
}
```

### Latest Sensor Readings

```bash
curl http://localhost:3000/api/latest
```

Example of selected fields from a response:

```json
[
  {
    "location": "Dow's Lake",
    "avgIceThickness": 34.05,
    "avgSurfaceTemperature": -5.42,
    "safetyStatus": "Safe"
  }
]
```

The actual response contains additional aggregation fields and available readings from all three locations.

### Historical Readings

```bash
curl http://localhost:3000/api/history
```

Returns a JSON array of aggregated sensor readings from the previous hour, ordered by timestamp.

For more information:

[API Documentation](docs/api-documentation.md)

## 10. Dashboard Features

### Location Cards

The dashboard displays three sensor locations:

- Dow's Lake
- Fifth Avenue
- NAC

Each card displays ice thickness, surface temperature, snow accumulation, external temperature, reading count and safety status.

### Safety Status

| Status | Condition | Color |
|---|---|---|
| Safe | Average ice thickness >= 30 cm and surface temperature <= -2C | Green |
| Caution | Average ice thickness >= 25 cm and surface temperature <= 0C | Orange |
| Unsafe | All other conditions | Red |

The Safe condition is evaluated first.

### Historical Charts

Chart.js displays historical trends for:

- Average ice thickness
- Average surface temperature

The charts display available readings from the previous hour.

### Automatic Refresh

The dashboard retrieves updated data every 30 seconds.

New aggregated readings are normally generated every 5 minutes by Azure Stream Analytics.

### Overall System Status

The dashboard calculates the overall status based on the available location readings.

Unsafe conditions have the highest priority, followed by Caution.

Safe is displayed when all three locations have fresh and safe readings.

### Stale Data Detection

Readings older than 10 minutes are identified as stale.

This helps users distinguish between recent and outdated sensor readings.

## 11. Azure App Service Deployment

### Application Configuration

| Setting | Value |
|---|---|
| Resource group | CST8916-Final-Project |
| Application name | rideau-canal-dashboard-41292622 |
| Region | Mexico Central |
| Operating system | Linux |
| Runtime | Node.js 22 LTS |
| Pricing plan | Basic B1 |
| Startup command | npm start |

### Deployment Steps

1. Create an Azure App Service.
2. Select Node.js 22 LTS as the runtime.
3. Configure the App Service environment variables.
4. Open Deployment Center.
5. Select GitHub as the deployment source.
6. Select the rideau-canal-dashboard repository.
7. Select the main branch.
8. Configure GitHub Actions.
9. Run the deployment workflow.
10. Verify that the build and deployment jobs succeed.
11. Open the deployed application and test the API endpoints.

### Azure Environment Variables

Configure the following settings in Azure App Service:

- COSMOS_ENDPOINT
- COSMOS_KEY
- COSMOS_DATABASE
- COSMOS_CONTAINER

Use the actual Cosmos DB endpoint and read-only key.

Azure App Service provides the application port automatically.

### Live Dashboard

https://rideau-canal-dashboard-41292622-hvfmgfesfxa9g2bt.mexicocentral-01.azurewebsites.net

### Live API Health Check

https://rideau-canal-dashboard-41292622-hvfmgfesfxa9g2bt.mexicocentral-01.azurewebsites.net/api/health

The deployed health endpoint successfully returned HTTP 200 OK with a healthy database connection during testing.

## 12. CI/CD Pipeline

GitHub Actions automates the application build and deployment.

The workflow installs dependencies, performs JavaScript syntax checks and deploys the application to Azure App Service.

The syntax checks verify server.js and public/app.js.

## 13. Troubleshooting

### Node.js Compatibility Error

The Azure Cosmos DB SDK requires a compatible Node.js version.

Upgrade to Node.js 22 and reinstall the dependencies.

### GitHub Actions Build Failure

The default npm test command initially caused the build to fail.

This was resolved by replacing it with JavaScript syntax checks.

### Error 403 - Web App Stopped

The Free F1 App Service plan exceeded its resource quota.

This was resolved by upgrading the App Service plan to Basic B1.

### Error 503 - Service Unavailable

The application failed during startup because the Cosmos DB endpoint contained placeholder text instead of a valid URI.

Azure application logs were used to identify the problem.

The correct Cosmos DB endpoint and read-only key were configured using Azure CLI.

After restarting the application, the health endpoint returned HTTP 200 OK.

### No Sensor Data

Check that:

- The Python simulator is running.
- Azure IoT Hub is receiving messages.
- Stream Analytics is running.
- Cosmos DB contains aggregated readings.
- The REST API endpoints are responding.

### Empty Historical Charts

The historical endpoint only retrieves readings from the previous hour.

Restart the simulator and wait for the aggregation window to complete if no recent data is available.

## 14. Security

- Credentials are stored in environment variables.
- The application uses a read-only Cosmos DB key.
- Sensitive files are excluded using .gitignore.
- Azure troubleshooting logs are excluded from GitHub.
- The deployed application supports HTTPS.

This educational application does not implement user authentication.

Additional security controls would be required for production use.

## 15. AI Tools Used

ChatGPT was used to generate initial versions of the Express backend, frontend code, CSS styling, Chart.js implementation and documentation.

ChatGPT also assisted with debugging and Azure deployment troubleshooting.

I configured the Azure resources, installed dependencies, tested the API endpoints, deployed the application, investigated startup errors and verified the deployed application.

## 16. Related Repositories

- [Main Project Documentation](https://github.com/Henok-Abraha/rideau-canal-monitoring)
- [Sensor Simulation](https://github.com/Henok-Abraha/rideau-canal-sensor-simulation)

## 17. References

- https://nodejs.org/
- https://expressjs.com/
- https://www.chartjs.org/
- https://learn.microsoft.com/azure/cosmos-db/
- https://learn.microsoft.com/azure/app-service/
- https://docs.github.com/actions
# rideau-canal-dashboard
