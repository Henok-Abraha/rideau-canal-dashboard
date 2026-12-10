# Rideau Canal Monitoring REST API Documentation

## 1. Overview

The REST API provides access to aggregated sensor data stored in Azure Cosmos DB.

The API is developed using Node.js, Express.js and the Azure Cosmos DB SDK.

All endpoints return data in JSON format.

## 2. Base URLs

### Local Development

http://localhost:3000

### Azure Deployment

https://rideau-canal-dashboard-41292622-hvfmgfesfxa9g2bt.mexicocentral-01.azurewebsites.net

## 3. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Check application and database health |
| GET | /api/latest | Retrieve latest readings for each location |
| GET | /api/history | Retrieve readings from the previous hour |

## 4. Health Check

### Endpoint

GET /api/health

### Description

Checks whether the application can communicate with Azure Cosmos DB.

### Example Request

```bash
curl http://localhost:3000/api/health
```

### Successful Response

HTTP 200 OK

```json
{
  "status": "healthy",
  "database": "connected"
}
```

### Failed Response

HTTP 503 Service Unavailable

```json
{
  "status": "unhealthy",
  "database": "disconnected"
}
```

## 5. Latest Sensor Readings

### Endpoint

GET /api/latest

### Description

Returns the most recent aggregated sensor reading available for each monitoring location.

The backend queries Cosmos DB using the location partition key and sorts readings by timestamp in descending order.

### Example Request

```bash
curl http://localhost:3000/api/latest
```

### Example Response

HTTP 200 OK

```json
[
  {
    "id": "Dow's Lake-2026-12-10T20:40:00.0000000Z",
    "location": "Dow's Lake",
    "timestamp": "2026-12-10T20:40:00.0000000Z",
    "avgIceThickness": 34.05,
    "minIceThickness": 30.16,
    "maxIceThickness": 37.33,
    "avgSurfaceTemperature": -5.42,
    "minSurfaceTemperature": -7.82,
    "maxSurfaceTemperature": -3.39,
    "maxSnowAccumulation": 7.45,
    "avgExternalTemperature": -6.67,
    "readingCount": 27,
    "safetyStatus": "Safe"
  }
]
```

This example shows one location with rounded values. The actual response includes available readings from all three locations and additional Cosmos DB metadata.

### Error Response

HTTP 500 Internal Server Error

```json
{
  "error": "Failed to retrieve latest readings"
}
```

## 6. Historical Sensor Readings

### Endpoint

GET /api/history

### Description

Returns aggregated sensor readings from the previous 60 minutes.

The backend calculates the timestamp for one hour before the current time and retrieves matching documents from Cosmos DB.

Results are ordered by timestamp in ascending order.

### Example Request

```bash
curl http://localhost:3000/api/history
```

### Example Response

HTTP 200 OK

```json
[
  {
    "location": "Dow's Lake",
    "timestamp": "2026-12-10T20:40:00.0000000Z",
    "avgIceThickness": 34.05,
    "avgSurfaceTemperature": -5.42,
    "safetyStatus": "Safe"
  },
  {
    "location": "Fifth Avenue",
    "timestamp": "2026-12-10T20:40:00.0000000Z",
    "avgIceThickness": 26.72,
    "avgSurfaceTemperature": -0.78,
    "safetyStatus": "Caution"
  },
  {
    "location": "NAC",
    "timestamp": "2026-12-10T20:40:00.0000000Z",
    "avgIceThickness": 21.18,
    "avgSurfaceTemperature": 0.47,
    "safetyStatus": "Unsafe"
  }
]
```

The example is abbreviated. Actual historical records contain all aggregation fields.

An empty array is returned when no readings are available within the previous hour.

### Error Response

HTTP 500 Internal Server Error

```json
{
  "error": "Failed to retrieve historical data"
}
```

## 7. Response Data Fields

| Field | Type | Description |
|---|---|---|
| id | String | Unique document identifier |
| location | String | Monitoring location |
| timestamp | String | Aggregation window timestamp in UTC |
| avgIceThickness | Number | Average ice thickness in cm |
| minIceThickness | Number | Minimum ice thickness in cm |
| maxIceThickness | Number | Maximum ice thickness in cm |
| avgSurfaceTemperature | Number | Average surface temperature in Celsius |
| minSurfaceTemperature | Number | Minimum surface temperature in Celsius |
| maxSurfaceTemperature | Number | Maximum surface temperature in Celsius |
| maxSnowAccumulation | Number | Maximum snow accumulation in cm |
| avgExternalTemperature | Number | Average external temperature in Celsius |
| readingCount | Number | Number of readings in the aggregation window |
| safetyStatus | String | Safe, Caution or Unsafe |

## 8. Safety Classification

Safety classification is performed by Azure Stream Analytics.

| Status | Condition |
|---|---|
| Safe | Average ice thickness >= 30 cm AND average surface temperature <= -2C |
| Caution | Average ice thickness >= 25 cm AND average surface temperature <= 0C, when not Safe |
| Unsafe | All other conditions |

The dashboard displays the classification received from Cosmos DB.

## 9. HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 500 | Failed to retrieve sensor data |
| 503 | Database connection or health check failure |

## 10. Data Refresh

- Sensors send telemetry approximately every 10 seconds.
- Stream Analytics processes data every 5 minutes.
- The dashboard requests updated data every 30 seconds.
- Historical charts display readings from the previous hour.

## 11. Security

The backend uses a read-only Cosmos DB key.

Database credentials are stored in environment variables and are not exposed to the frontend.

The deployed API uses HTTPS.

User authentication is not implemented because this is an educational application using simulated data.

## 12. API Testing

The API was tested locally and after deployment to Azure App Service.

The deployed health endpoint returned HTTP 200 OK and confirmed successful communication with Cosmos DB.

The latest and historical endpoints were also tested to retrieve aggregated sensor readings.

## 13. Related Documentation

- [Dashboard README](../README.md)
- [Main Project Documentation](https://github.com/Henok-Abraha/rideau-canal-monitoring)
- [Sensor Simulation](https://github.com/Henok-Abraha/rideau-canal-sensor-simulation)

