# College Transport Manager - Frontend

This is a standalone React frontend for a college transportation management system. It has been specifically architected for a backend developer or AI to easily create and integrate a compatible Java API.

## Goal for the Backend AI

Your primary goal is to **create a complete Java Spring Boot backend** that fulfills the API contract required by this frontend. The frontend is fully functional using a mock API; your task is to replace this mock service with a real, persistent backend.

## How to Integrate Your Backend

The frontend is designed for a seamless swap of the API service.

1.  **Implement the API Contract**: The definitive contract is the TypeScript interface located at `src/api/apiService.ts`. Your Java REST controllers must match the functionality of every method in this interface. A detailed specification is provided below.
2.  **Use the `RealApiService`**: The file `src/api/realApiService.ts` has already been created for you. It contains all the `fetch` calls to the backend endpoints you will create. You should not need to modify this file.
3.  **Update the API Provider**: In `src/contexts/ApiContext.tsx`, simply change the application to use the `RealApiService`.

    ```typescript
    // In src/contexts/ApiContext.tsx

    // BEFORE:
    import { MockApiService } from '../api/mockApiService';
    const apiService = new MockApiService();

    // AFTER:
    import { RealApiService } from '../api/realApiService'; // Import the real service
    const apiService = new RealApiService(); // Instantiate it
    ```

---

## API Specification

**Base URL**: `/api` (The `realApiService.ts` is configured to use this relative path)
**Data Models**: All data structures are defined in `src/types.ts`. Your Java DTOs/Entities should mirror these types.
**Error Handling**: Failed requests should return appropriate HTTP status codes (e.g., 400 for bad requests, 404 for not found, 500 for server errors) and a JSON body with a `message` field, like: `{ "message": "Error details here" }`.

### Authentication

The current frontend uses a mock login. You can implement a proper authentication system (e.g., JWT). For now, you can create a simple user service that validates the hardcoded credentials (`admin`/`password`, `student`/`password`) from `src/contexts/AuthContext.tsx`.

### Campuses

-   **`GET /api/campuses`**: Get all campuses.
    -   **Response**: `200 OK` with `Campus[]`.
-   **`POST /api/campuses`**: Add a new campus.
    -   **Request Body**: `Omit<Campus, 'id'>`.
    -   **Response**: `201 Created` with the newly created `Campus` object (including its generated ID).
-   **`PUT /api/campuses/{id}`**: Update an existing campus.
    -   **Request Body**: `Campus`.
    -   **Response**: `200 OK` with the updated `Campus` object.
-   **`DELETE /api/campuses/{id}`**: Delete a campus.
    -   **Response**: `204 No Content`.
    -   **Logic**: Should fail with a `400 Bad Request` if the campus is assigned to any routes, returning a meaningful error message.

### Buses

-   **`GET /api/buses`**: Get all buses.
    -   **Response**: `200 OK` with `Bus[]`.
-   **`POST /api/buses`**: Add a new bus.
    -   **Request Body**: `Omit<Bus, 'id' | 'serviceHistory'>`.
    -   **Response**: `201 Created` with the new `Bus` object.
-   **`PUT /api/buses/{id}`**: Update an existing bus.
    -   **Request Body**: `Bus`.
    -   **Response**: `200 OK` with the updated `Bus` object.
-   **`DELETE /api/buses/{id}`**: Delete a bus.
    -   **Response**: `204 No Content`.
    -   **Logic**: Should fail with `400 Bad Request` if the bus is assigned to any routes.

### Service Records (nested under Buses)

-   **`POST /api/buses/{busId}/servicerecords`**: Add a service record to a bus.
    -   **Request Body**: `Omit<ServiceRecord, 'id'>`.
    -   **Response**: `201 Created` with the new `ServiceRecord`.
-   **`PUT /api/buses/{busId}/servicerecords/{recordId}`**: Update a service record.
    -   **Request Body**: `ServiceRecord`.
    -   **Response**: `200 OK` with the updated `ServiceRecord`.
-   **`DELETE /api/buses/{busId}/servicerecords/{recordId}`**: Delete a service record.
    -   **Response**: `204 No Content`.

### Routes

-   **`GET /api/routes`**: Get all routes.
    -   **Response**: `200 OK` with `RouteInfo[]`.
-   **`POST /api/routes`**: Add a new route.
    -   **Request Body**: `RouteInfo`.
    -   **Response**: `201 Created` with the new `RouteInfo`.
-   **`PUT /api/routes/{id}`**: Update an existing route.
    -   **Request Body**: `RouteInfo`.
    -   **Response**: `200 OK` with the updated `RouteInfo`.
-   **`DELETE /api/routes/{id}`**: Delete a route.
    -   **Response**: `204 No Content`.

### Student Applications

-   **`GET /api/applications`**: Get all student applications.
    -   **Query Params (Optional)**: Should be filterable by `status` and `campusId`.
    -   **Response**: `200 OK` with `StudentApplication[]`.
-   **`POST /api/applications`**: Submit a new application.
    -   **Request Body**: `Omit<StudentApplication, 'id' | 'applicationDate' | 'status'>`.
    -   **Response**: `201 Created` with the new `StudentApplication`.
-   **`PATCH /api/applications/{applicationId}`**: Update an application's status.
    -   **Request Body**: `{ "status": "approved" | "rejected" }`.
    -   **Response**: `200 OK` with the updated `StudentApplication`.
# GoogleAI-ForJules
