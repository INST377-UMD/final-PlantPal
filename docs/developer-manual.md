# PlantPal Developer Manual

## 1. Project Overview

PlantPal is a web application designed to help plant enjoyers of varying skill levels keep track of their plants in one place.  It incorporates weather, planning, and care needs.  Users can select the type of plant that they have and the app will automatically save their plant to their nursery along with detailed care information on pruning, sunlight, and watering.  They may also check weather forecasts for their area to see if plants should be moved inside or outside based on weather and care needs.  Finally, users may add care tasks to their calendar to make them easier to keep track of.  Users can see a summary of all this information on the home page!

## 2. Project Structure
final-PlantPal/
│
├── docs/
│   └── developer-manual.md
│
├── public/
│   ├── backend/
│   │   ├── calendar.js
│   │   ├── home.js
│   │   ├── nursery.js
│   │   └── weather.js
│   │
│   ├── frontend/
│   │   ├── style
│   │   │   ├── fonts
│   │   │   │   ├── Ekainos Personal Use Only.ttf
│   │   │   │   └── Floralia.ttf
│   │   │   │
│   │   │   └──style.css
│   │   │   
│   │   ├── about.html
│   │   ├── calendar.html
│   │   ├── footer.js
│   │   ├── help.html
│   │   ├── home.js
│   │   ├── nursery.html
│   │   └── weather.html
│   │   
│   └── favicon.ico
│
├── .env
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
├── README.md
└── vercel.json

## 3. Requirements

Developers need the following software:

- Node.js
- npm
- Visual Studio Code
- A Supabase account and project
- A Perenual account (API Key)
- An internet connection

## 4. Installation

1. Clone the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Open the integrated terminal.
4. Install project dependencies:

   bash
npm install

5. Create a `.env` file in the main project directory.

6. Add the Supabase connection information:

   env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key

7. Add the API Key information:
   env
PLANT_API_KEY=your_api_key


## 5. Running the Application

Start the server using:

   bash
npm start

Open the application in a browser:
http://localhost:3000

## 6. Dependencies

The project uses the following npm dependencies:

Express: Creates the backend server and API routes 
Supabase JS: Connects the backend to the Supabase database 
dotenv: Loads environment variables 
Nodemon: Restarts the server during development 

The frontend also uses:

Calendar.js: Displays a 7 day calendar as well as a list of upcoming tasks 
Swiper.js: Creates the favorites image carousel
font-awesome.js: Icons to be used for page navigation and information output

## 7. API Documentation

PlantPal uses API routes to retrieve plant/task information, save plants/tasks to Supabase, and manage the user's plant collection and calendar. The backend communicates with the Perenual API for plant information and Supabase for saved plant/task records.

The documentation below covers the plant/task-related routes. Weather information is retrieved directly from Open-Meteo and a geocoding API by the frontend, rather than through the PlantPal backend routes.

### **GET /api/plantslist**

Retrieves a list of plant species from the Perenual API. This information is used to populate the plant search and selection options in PlantPal.

**Method:** GET

**Query parameters:**

| Parameter | Description                                        |
| --------- | -------------------------------------------------- |
| `page`    | Page number of plant results to retrieve.          |
| `indoor`  | Filters results for indoor plants when set to `1`. |

**Example:**

```
/api/plantslist?indoor=1&page=1
```

**Response:** Returns plant species information from Perenual, including plant IDs, common names, and scientific names.

### **GET /api/plantsdetails/:speciesID**

Retrieves detailed information about a selected plant species from Perenual.

**Method:** GET

**URL parameter:**

| Parameter   | Description                                |
| ----------- | ------------------------------------------ |
| `speciesID` | Perenual ID of the selected plant species. |

**Response:** Returns detailed information about the selected plant, including its scientific name, common name, image, and care information when available.

**Example:**

```
/api/plantsdetails/123
```

### **GET /api/plantsguide/:speciesID**

Retrieves detailed care guide about a selected plant species from Perenual.

**Method:** GET

**URL parameter:**

| Parameter   | Description                                |
| ----------- | ------------------------------------------ |
| `speciesID` | Perenual ID of the selected plant species. |

**Response:** Returns a detailed care guide for sunlight, watering, and pruning on the specified plant species from Perenual.

**Example:**

```
/api/plantsguide/123
```

### **GET /api/plants**

Retrieves all plants saved in the PlantPal Supabase database.

**Method:** GET

**Parameters:** None

**Response:** Returns a collection of saved plant records, including each plant's nickname, species information, image, sunlight requirements, watering requirements, pruning information, personal notes, and detailed care information.

### **POST /api/plants**

Saves a selected plant to the Supabase plants table.

**Method:** POST

**Request body:**

```
{
    "species_id": 123,
    "nickname": "My Monstera",
    "common_name": "Monstera",
    "scientific_name": "Monstera deliciosa",
    "image": "https://example.com/monstera.jpg",
    "sunlight": "Part sun",
    "watering": "Average",
    "pruning": "January, May, August",
    "notes": "Keep away from direct sunlight.",
    "care_detailed": {
        "sunlight": "Detailed sunlight instructions.",
        "watering": "Detailed watering instructions.",
        "pruning": "Detailed pruning instructions."
    }
}
```

**Required fields:**

- `species_id`
- `nickname`

**Response:** Returns the newly saved plant record from Supabase.

### **DELETE /api/plants/:id**

Deletes a saved plant from the Supabase database using its database ID.

**Method:** DELETE

**URL parameter:**

| Parameter | Description                         |
| --------- | ----------------------------------- |
| `id`      | Database ID of the plant to delete. |

**Example:**

```
/api/plants/1
```

**Response:** Returns a confirmation message when the plant is successfully deleted.

## **GET /task**

Retrieves all tasks saved in the PlantPal Supabase database.

**Method:** GET

**Parameters:** None

**Response:** Returns a collection of saved task records, including each task's ID, associated plant ID, task category, task name, due date, completion status, notes, user ID, and creation timestamp.

**Error Responses:**
- **500 Internal Server Error:** Unable to retrieve saved tasks.

---

## **POST /task**

Creates and saves a new task in the PlantPal Supabase database.

**Method:** POST

**Parameters:** Requires a JSON request body containing the following fields:

| Parameter | Description | Required |
|---|---|---|
| `plant_id` | ID of the plant associated with the task. | Yes |
| `category` | Category of the task (e.g., watering, pruning, fertilizing). | Yes |
| `name` | Name or description of the task. | Yes |
| `due_date` | Date the task should be completed. | Yes |
| `complete` | Boolean indicating whether the task is completed. | Yes |
| `notes` | Additional notes associated with the task. | Yes can be null |

**Response:** Returns the newly created task record, including its automatically generated ID and creation timestamp, along with the submitted task information.

**Status Code:** 201 Created

**Error Responses:**
- **500 Internal Server Error:** Unable to save the task. The response may include additional database error details.

---

## **DELETE /task/:id**

Deletes a task from the PlantPal Supabase database using its unique task ID.

**Method:** DELETE

**Parameters:**
- `id` (URL parameter): The unique numeric ID of the task to be deleted.

**Response:** Returns a confirmation message indicating that the task was successfully deleted.

**Example:** `DELETE /task/12`

**Error Responses:**
- **400 Bad Request:** The provided task ID is invalid or is not numeric.
- **500 Internal Server Error:** Unable to delete the task.

---

## **PATCH /task/:id**

Updates the completion status of an existing task in the PlantPal Supabase database. This endpoint is used when a user checks off or unchecks a task in the calendar.

**Method:** PATCH

**Parameters:**
- `id` (URL parameter): The unique numeric ID of the task to be updated.

**Request Body:** Requires a JSON object containing:

| Parameter | Description | Required |
|---|---|---|
| `complete` | Boolean indicating whether the task is completed (`true`) or incomplete (`false`). | Yes |

**Example Request:**
```json
{
    "complete": true
}
```

**Response:** Returns the updated task record, including its updated completion status and other task information.

**Error Responses:**
- **400 Bad Request:** The task ID is invalid or the completion status is not a boolean.
- **404 Not Found:** No task exists with the provided ID.
- **500 Internal Server Error:** Unable to update the task.

### External API Services

PlantPal also uses external APIs directly for weather functionality.

**Open-Meteo Weather API**

Retrieves weather forecast information based on latitude and longitude coordinates.

**Method:** GET

**Parameters:** Latitude, longitude, and requested weather variables.

**Response:** Returns weather information such as daily high and low temperatures, precipitation probability, precipitation amount, and UV index.

**Geocoding API**

Converts a user's city and state or ZIP code into geographic coordinates.

**Method:** GET

**Parameters:** User-entered location information.

**Response:** Returns matching location information, including latitude and longitude, which are then used to request weather data from Open-Meteo.

## 8. Database Information

The application uses Supabase to store plants for the nursery as well as calendar events/tasks.

The plants table contains the following information:

| id | Unique plant record ID |
| created_at | Date the plant was added to the nursery |
| uid | User ID associated with the plant (added for login functionality that has not been implemented) |
| species_id | API id for the selected plant species |
| nickname | User delegated nickname for the plant |
| common_name | Common name for the plant |
| image | Image url to be shown on plant card |
| sunlight | Sunlight needs |
| watering | Watering needs |
| pruning | Pruning |
| notes | Notes on plant inputted by user |
| care_detailed | Detailed care for sunlight, watering, and pruning if users desire more information |
| scientific_name | scientific plant name |

The tasks table contains the following information:

| id | Unique task record ID |
| created_at | Date the task was added to the calendar |
| uid | User ID associated with the plant (added for login functionality that has not been implemented) |
| plant_id | API id for the selected plant species that is being assigned a task |
| task_name | Name of the specific task to be done |
| task_category | Category of the task (e.g. watering, pruning) |
| due_date | Date the task must be completed by (appears on calendar) |
| complete | Boolean to indicate task's completeness |
| notes | Notes on task inputted by user |


## 9. Testing

The following manual tests can be used to verify application functionality.

| Open the home page | Upcoming Tasks, Current Weather, and Total Plants in Nursery should load |
| Open the Nursery | All plants that have been added previously should appear in the Swiper carousel |
| Add a plant by filling in all appropriate fields | The plant should appear in the Swiper |
| Click delete plant | The plant should disappear from the Swiper |
| Open Calendar | A 7 day calendar should appear along with upcoming tasks |
| Add a task by filling in all appropriate fields | The task will be added to both the calendar and upcoming tasks|
| Open Weather and input either zipcode or city| A 7 day weather forecast will be displayed for your area|
| Navigate between pages | All navigation links work |

## 10. Known Issues

- Calendar.js and Swiper.js require an internet connection because they are loaded from external CDNs.
- Supabase must be configured correctly for plant nursery functionality to work.
- The project currently requires automated testing and is not automated.
- Calendar.js has an issue with the date rendering.  Weekdays show up on the correct columns but the day number is incorrect (it is skewed up one).  This is a bug in calendar.js and can be 'fixed' by electing not to display the day number.
- Deleting a plant from supabase could cause issues if there are tasks in the calendar with that plant

## 11. Future Improvements

Potential improvements for future developers include:

- Add routine checks for backend/frontend as well as for API retrieval.
- Add functionality for outdoor plants as well by including a way for users to differentiate between the two so the dropdown is not overwhelming.
- Add an option to upload an image of a plant rather than relying on API provided stock photos.
- Add login functionality so that users aren't all adding to the same database and can have their own, unique nursery
- Automate task input to calendar.  Calendar can see care needs of individual plants and automatically add required tasks to the calendar.
- Incorporate weather into calendar functionality (ex. 'Rain expected, move plants outside)
- Improve the mobile layout and user experience, this application is catered to web users.
- Improve error handling for cases where various calls fail.
- Account for cases where users delete a plant that already has tasks assigned to it