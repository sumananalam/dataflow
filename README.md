# DataFlow - Full Stack Data Collection Application

A complete, beginner-friendly Full Stack Data Collection Application built using **React.js, Java Spring Boot, and MySQL**.

---

## 📁 Project Structure

```text
DataCollectionApp/
├── frontend/ (or root React app)
│   ├── src/
│   │   ├── App.tsx          # React frontend dashboard & form
│   │   ├── index.css        # Tailwind CSS styles
│   │   └── main.tsx         # React entry point
│   ├── package.json         # Frontend dependencies
│   └── vite.config.ts       # Vite configuration
├── backend/
│   ├── pom.xml              # Maven dependencies for Spring Boot
│   └── src/
│       └── main/
│           ├── java/com/example/datacollection/
│           │   ├── DataCollectionApplication.java  # Main Boot App
│           │   ├── controller/PersonController.java # REST endpoints
│           │   ├── model/Person.java              # JPA Entity
│           │   ├── repository/PersonRepository.java # JPA Repository
│           │   ├── service/PersonService.java     # Business logic & CSV export
│           │   └── exception/GlobalExceptionHandler.java # Error handling
│           └── resources/
│               └── application.properties         # Database config
├── database/
│   └── schema.sql           # MySQL database setup & seed script
└── README.md                # Setup & documentation
```

---

## 🚀 Beginner-Friendly Explanations

### 1. What Each File Does
- **`Person.java` (Entity):** Maps Java objects to the `people` table in MySQL using Hibernate ORM.
- **`PersonRepository.java` (Repository):** Provides built-in database methods (`save`, `findAll`, `findById`) via Spring Data JPA without writing raw SQL.
- **`PersonService.java` (Service):** Contains business logic, validation processing, and CSV generation.
- **`PersonController.java` (Controller):** Exposes REST API endpoints (`/api/people`) that the React frontend calls.
- **`App.tsx` (React Frontend):** Renders the responsive form, data table, record counter, and CSV export buttons.

### 2. How React Communicates with Spring Boot
1. The user fills out the form in **React** and clicks **Save**.
2. React uses the `fetch()` API to send an HTTP `POST` request to `http://localhost:8080/api/people` containing the JSON payload.
3. Spring Boot's `@RestController` (`PersonController`) receives the request, validates the input fields, and asks the `PersonService` to save the record.
4. The service uses Hibernate to insert the record into the **MySQL** database.
5. Spring Boot responds with HTTP 201 Created and the saved record data. React updates the UI state instantly and displays a success notification!

### 3. How CSV Downloading Works
- When the user clicks **Download CSV**:
  - React requests `GET /api/people/export`.
  - Spring Boot queries all records from MySQL, formats them into standard CSV format with column headers (`ID,Name,Age,Sex,Email,Phone,Created At`), and returns it with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="people.csv"`.
  - The browser automatically downloads `people.csv`.

---

## 🛠️ Step-by-Step Setup & Running Instructions

### Prerequisites
- **Java JDK 17 or 21** installed.
- **Maven** installed.
- **MySQL Server** installed and running.
- **Node.js (v18+)** installed.

---

### Step 1: Set Up MySQL Database
1. Open your MySQL terminal or MySQL Workbench.
2. Run the SQL script located in `/database/schema.sql`:
   ```sql
   CREATE DATABASE IF NOT EXISTS data_collection;
   USE data_collection;
   ```
   *(The tables and sample data will automatically be created/updated by Spring Boot when you run the backend).*

---

### Step 2: Run the Java Spring Boot Backend
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
   *(Note: If testing in this AI Studio preview, an Express/SQLite backend runs automatically on port 3000 to power the live preview. For local Spring Boot backend, run the steps below).*
2. Configure your MySQL credentials in `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```
3. Build and run the Spring Boot application using Maven:
   ```bash
   mvn clean spring-boot:run
   ```
4. The backend will start on **`http://localhost:8080`**.

---

### Step 3: Run the React Frontend
1. Open a new terminal window in the project root directory.
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open **`http://localhost:3000`** in your browser to use the application!
