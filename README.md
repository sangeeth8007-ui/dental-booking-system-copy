# 🦷 Dental Booking System

A full-stack dental hospital management system with appointment booking, admin dashboard, and HOD dashboard.

---

## 🚀 Features

* Patient appointment booking
* Admin dashboard
* HOD dashboard
* JSON-based mock backend (for development)
* React frontend

---

## 📁 Project Structure

```
dental-booking-system/
├── frontend/
├── DB/
│   ├── data.json
│   ├── hodData.json
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository

```
git clone https://github.com/Dineshkanna-FSDev/dental-booking-system.git
cd dental-booking-system
```

---

## 💻 Run Frontend

```
cd frontend
npm install
npm start
```

👉 Runs on: http://localhost:3000

---

## 🗄️ Run Mock Backend (JSON Server)

### Start main data server

```
npx json-server --watch DB/data.json --port 3001
```

👉 Runs on: http://localhost:3001

---

### Start HOD data server

```
npx json-server --watch DB/hodData.json --port 3002
```

👉 Runs on: http://localhost:3002

---
### Start CaseSheet data server

```
npx json-server --watch DB/CaseSheet.json --port 3003
```

👉 Runs on: http://localhost:3003

---

## 🧪 Notes

* Make sure both JSON servers are running before using the app
* Ports used:

  * Frontend → 3000
  * Data API → 3001
  * HOD API → 3002

---

## 🛠️ Tech Stack

* Frontend: React.js
* Backend (Mock): JSON Server
* Version Control: Git & GitHub

---

## 📌 Future Improvements

* Replace JSON server with Node.js backend
* Add authentication system
* Improve UI/UX
* Add real-time notifications

---

## 👨‍💻 Author

Dinesh Kanna R
GitHub: https://github.com/Dineshkanna-FSDev
