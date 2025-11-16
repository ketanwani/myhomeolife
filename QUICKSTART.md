# HomeoCare - Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Python 3.10+ installed (`python --version`)
- ✅ Node.js 18+ installed (`node --version`)
- ✅ PostgreSQL 14+ installed and running
- ✅ Git installed

## Step-by-Step Setup

### 1. Database Setup (2 minutes)

```bash
# Open PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE homeocare_db;

# Exit
\q
```

### 2. Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env    # Windows
cp .env.example .env      # Mac/Linux

# Run migrations
python manage.py migrate

# Create admin user (follow prompts)
python manage.py createsuperuser

# Start server
python manage.py runserver
```

✅ Backend running at http://localhost:8000

### 3. Frontend Setup (1 minute)

Open a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create env file
copy .env.example .env.local    # Windows
cp .env.example .env.local      # Mac/Linux

# Start development server
npm run dev
```

✅ Frontend running at http://localhost:3000

## First Login

1. Open browser: http://localhost:3000
2. Click **"Register"**
3. Fill in your details:
   - Username: `doctor1`
   - Email: `doctor@homeocare.com`
   - Password: (your choice, min 8 chars)
   - First Name: John
   - Last Name: Doe
4. Click **"Register"**
5. You'll be logged in automatically!

## Quick Test Flow

### Add a Patient (30 seconds)
1. Click **"Patients"** → **"Add New Patient"**
2. Fill in:
   - Name: Sarah Johnson
   - Age: 35
   - Gender: Female
   - Phone: 555-1234
3. Click **"Create Patient"**

### Create Consultation (1 minute)
1. On patient detail page, click **"New Consultation"**
2. Enter notes:
   ```
   Patient complains of severe headache for 3 days.
   Pain is throbbing, worse in the morning.
   Accompanied by nausea and sensitivity to light.
   Patient appears anxious and restless.
   ```
3. Add diagnosis: "Migraine"
4. Click **"Create Consultation"**

### Use AI Analysis (10 seconds)
1. On consultation detail page, click **"Run AI Analysis"**
2. Review AI suggestions:
   - Summary
   - Key symptoms
   - Suggested rubrics
   - Suggested remedies

### Prescribe Remedies (20 seconds)
1. In "Final Prescribed Remedies" section
2. Enter: `Belladonna 30C, Nux Vomica 200C`
3. Click **"Save Remedies"**

### Create Invoice (30 seconds)
1. Click **"Create Invoice"** button
2. Add line items:
   - Consultation Fee: $100
   - Remedies: $50
3. Click **"Create Invoice"**

### Download PDF (5 seconds)
1. On invoice page, click **"Download PDF"**
2. PDF will download automatically!

### Print Invoice (5 seconds)
1. Click **"Print Invoice"**
2. Browser print dialog opens
3. Print or save as PDF

## 🎉 Success!

You've successfully:
- ✅ Set up the complete application
- ✅ Created a patient
- ✅ Recorded a consultation
- ✅ Used AI analysis
- ✅ Prescribed remedies
- ✅ Generated an invoice
- ✅ Downloaded PDF and printed

## Next Steps

- Explore the **Dashboard** for overview
- Add more patients
- Try different symptoms for AI analysis
- Customize clinic details in `backend/.env`
- Review API documentation in main README

## Common Commands

### Start Backend
```bash
cd backend
venv\Scripts\activate    # Windows
source venv/bin/activate # Mac/Linux
python manage.py runserver
```

### Start Frontend
```bash
cd frontend
npm run dev
```

### Access Admin Panel
1. Go to http://localhost:8000/admin
2. Login with superuser credentials
3. Manage all data directly

## Troubleshooting

**Can't connect to database?**
```bash
# Verify PostgreSQL is running
# Windows: Check Services
# Mac: brew services list
# Linux: sudo systemctl status postgresql
```

**Port already in use?**
```bash
# Backend: Change port
python manage.py runserver 8001

# Frontend: Change port
npm run dev -- -p 3001
```

**Module not found?**
```bash
# Backend
pip install -r requirements.txt

# Frontend
npm install
```

**Need help?** Check the main [README.md](README.md) for detailed documentation.

---

**Happy coding! 🚀**
