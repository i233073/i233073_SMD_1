# FLEX+
### Actionable Academic & Feedback Assistant

FLEX+ is a mobile-first React Native application designed to improve selected parts of a university's existing FLEX student portal.

The existing FLEX portal provides academic information such as attendance, marks, and course feedback. However, students may have to interpret this information themselves.

FLEX+ addresses this problem by converting academic information into **simple, understandable, and actionable guidance**.
The application uses **local/mock data** for demonstration purposes and does not connect to the real FLEX system.
---

# Proposed Solution

FLEX+ focuses on five main areas:

1. **Home**
2. **Attendance Analyzer**
3. **Marks & Grade Analyzer**
4. **Course Feedback**
5. **Academic Dashboard**

The application does not attempt to recreate the complete FLEX portal. Instead, it focuses on selected student problems and provides actionable information from existing academic data.

---

# Main Features

## 1. Home

The Home screen provides an overview of the student's academic situation.

It displays:

student information
It also contains a **"What Needs Your Attention?"** section.

This section generates simple alert cards based on the student's mock data.

Examples include:

* Attendance below the required percentage
* A course that requires academic focus
* A course feedback response or action update

The alerts are generated from the application's data rather than being unrelated hard-coded messages.

---

## 2. Attendance Analyzer

The Attendance Analyzer converts attendance information into useful guidance.

For each course, it can display:

* Classes conducted
* Classes attended
* Classes remaining
* Current attendance percentage
* Required attendance
* Risk status

The application uses the following university rule:

* Total classes = 31
* Required attendance = 80%
* Below 80% means the student is below the required threshold.
* If all 31 classes are completed and attendance is below 80%, the student is debarred.

The application uses simple statuses:

* SAFE
* AT RISK
* CRITICAL
* RECOVERY NOT POSSIBLE
* DEBARRED

### Attendance Calculations

FLEX+ can calculate the minimum number of upcoming classes that must be attended to reach 80%, when recovery is mathematically possible.

It can also check whether the student can miss the next class.

For example:

```text
Current:
20 / 24 = 83.33%

If next class is missed:
20 / 25 = 80%

Result:
You can miss one class, but your attendance will fall to exactly 80%.
```

The application also handles the **Recovery Not Possible** case.

For example:

```text
25 classes conducted
18 attended
6 remaining

Maximum possible final attendance:
24 / 31 = 77.42%

Result:
Recovery is no longer possible.
```

The most urgent course is identified using simple comparison logic rather than AI or machine learning.

---

## 3. Marks & Grade Analyzer

The Marks & Grade Analyzer explains the difference between raw marks and absolute marks.

The course total is:

```text
Quizzes       = 10 absolute
Assignments   = 10 absolute
Sessional 1   = 20 absolute
Sessional 2   = 20 absolute
Final Exam    = 40 absolute

Total         = 100 absolute
```

Grade requirements:

```text
A  = 86 absolute
A+ = 90 absolute
```

### Quiz Calculation

Multiple quizzes are supported.

For example:

```text
Quiz 1 = 8/10
Quiz 2 = 7/10
Quiz 3 = 9/10
Quiz 4 = 6/10

Raw total = 30/40

Quiz absolute:

30 / 40 × 10 = 7.5

Quiz contribution = 7.5 / 10 absolute
```

### Assignment Calculation

Multiple assignments are also supported.

Example:

```text
Assignment 1 = 8/10
Assignment 2 = 17/20
Assignment 3 = 9/10

Raw total = 34/40

Assignment absolute:

34 / 40 × 10 = 8.5

Assignment contribution = 8.5 / 10 absolute
```

### Final Exam Requirement

The application calculates how many marks are required in the final exam.

For example:

```text
Current Absolute = 51

A Target:
86 - 51 = 35

Required final marks = 35/40
```

For A+:

```text
90 - 51 = 39

Required final marks = 39/40
```

The application also checks whether A or A+ is still mathematically achievable.

---

## 4. Course Focus

FLEX+ compares courses using simple and transparent rules.

For example:

```text
Software Engineering
82 absolute
4 marks away from A

Database Systems
68 absolute
18 marks away from A

AI
88 absolute
A already achieved
```

The application can identify a course that requires more attention.

Attendance risk can also be considered.

For example, a course with low attendance and a large gap to the A target may require more attention than a course where the A grade has already been achieved.

No AI or complicated recommendation algorithm is used.

---

## 5. Course Feedback

The Course Feedback feature focuses on the student's visibility after submitting feedback.

Instead of only showing how many feedback forms were submitted, FLEX+ shows the feedback lifecycle:

```text
Submitted
   ↓
Read by Instructor
   ↓
Instructor Responded
   ↓
Action Confirmed
```

Example:

```text
Course:
Mobile Application Development

Student Feedback:
"More practical examples would be helpful."

✓ Feedback Submitted
✓ Read by Instructor
✓ Instructor Responded
✓ Action Confirmed
```

The application can also display the instructor's sample response and the confirmed action.

Possible feedback states include:

1. Submitted — waiting for instructor to read
2. Submitted + Read — waiting for response
3. Submitted + Read + Responded — waiting for action confirmation
4. All stages completed
5. No feedback submitted

The instructor responses are **mock/sample data**. No real instructor communication system or backend is implemented.

---

# 6. Academic Dashboard

The Academic Dashboard provides a visual summary of academic performance.

The project uses **react-native-chart-kit** as required by the assignment.

Two main charts are included.

### Bar Chart

The bar chart displays current absolute marks by course.

Example:

```text
Software Engineering — 82
Database Systems     — 68
AI                   — 88
Mobile Development   — 79
```

### Line Chart

The line chart displays CGPA progression across semesters.

Example:

```text
Semester 1 — 2.8
Semester 2 — 3.0
Semester 3 — 3.15
Semester 4 — 3.3
Semester 5 — 3.42
```

### PLO Performance

PLO performance is displayed using simple progress bars/cards.

Example:

```text
PLO 1 — 90%
PLO 2 — 72%
PLO 3 — 88%
PLO 4 — 61%
```

The application can identify a PLO that needs improvement.

---

# Technology Stack

FLEX+ is intentionally implemented using a simple technology stack suitable for a university assignment.

### Technologies

* React Native
* Expo
* JavaScript
* Functional Components
* React `useState`
* React `useEffect` where required
* `react-native-chart-kit`

### Data

The project uses **local/mock data**.
---

# React Native Concepts Demonstrated

The application naturally demonstrates the following React Native/JavaScript concepts:

* Components
* Props
* `useState`
* Event handling
* Conditional rendering
* `map()`
* `filter()`
* `find()`
* Arrays
* Objects
* Functions
* User input
* Validation
* Data-driven UI
* Reusable components

The project intentionally avoids unnecessary advanced architecture.

---

# Project Structure

The project uses a simple structure.

```text
FLEX+
│
├── app/
│   └── ...
│
├── assets/
│   └── ...
│
├── package.json
├── app.json
└── README.md
```

Reusable UI components can include simple components such as:

```text
Header
StudentInfo
AlertCard
CourseCard
AttendanceCard
MarksCard
FeedbackCard
ProgressBar
Button
```

Each component has a clear purpose and is kept small enough to understand easily.

---

# Installation

## Requirements

Before running FLEX+, install:

* Node.js
* npm
* Android Studio
* Android Emulator
* Expo project dependencies

run:
```bash
npm install
```

This installs the dependencies required by the project.

### 3. Start the Expo development server
# Running on Android Emulator

Make sure Android Studio is installed and an Android emulator is available.

### Step 1 — Open Android Studio

Open Android Studio.

### Step 2 — Start the Emulator

Open the Android Virtual Device Manager and start your emulator.

Wait until Android finishes booting.

### Step 3 — Start FLEX+

In the FLEX+ project terminal, run:

```bash
npx expo start
```

### Step 4 — Open the application

After Expo starts, press:

```text
a
```

in the Expo terminal.

This opens the application on the running Android emulator.

---

# Conclusion

FLEX+ improves the student experience by changing academic information from something students simply **view** into information they can **understand and act upon**.

The application focuses on three main questions:

> **What is happening?**

> **What does it mean?**

> **What should I do?**

By combining simple calculations, conditional logic, reusable React Native components, and clear visualizations, FLEX+ provides an understandable mobile-first academic assistant without unnecessary complexity.
