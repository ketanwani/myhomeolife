# HomeoCare - Homeopathic Practice Management System

A complete MVP web application for homeopathic doctors to manage patients, consultations, AI-assisted diagnosis, and billing.

> 📚 **New to the project?** Start with [INDEX.md](INDEX.md) for a complete documentation guide!
>
> 🐳 **Want to start quickly?** See [DOCKER_QUICKSTART.md](DOCKER_QUICKSTART.md) for 3-minute setup!

## Features

- **Patient Management**: Add, edit, view, and manage patient records
- **Consultation Management**: Record detailed consultation notes and history
- **AI Assistant**: AI-powered analysis to extract symptoms, suggest rubrics, and recommend remedies
- **Prescription Management**: Record final prescribed remedies for each consultation
- **Invoice & Billing**: Create, view, and manage invoices
- **PDF Export**: Download invoices as PDF files
- **Print Support**: Browser-based printing with print-friendly layouts
- **JWT Authentication**: Secure user authentication and authorization

## Tech Stack

### Backend
- **Python Django** 4.2.7
- **Django REST Framework** 3.14.0
- **PostgreSQL** database
- **JWT Authentication** (djangorestframework-simplejwt)
- **ReportLab** for PDF generation
- **OpenAI API** integration (with mock fallback)

### Frontend
- **Next.js** 14 (React 18)
- **TypeScript**
- **Tailwind CSS** for styling
- **Axios** for API calls

## Project Structure

```
homeolife/
├── backend/
│   ├── homeocare/          # Django project settings
│   ├── patients/           # Patient management app
│   ├── consultations/      # Consultation management app
│   ├── billing/            # Invoice & billing app
│   ├── ai_assistant/       # AI analysis service
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── app/                # Next.js app directory
│   ├── components/         # Reusable components
│   ├── lib/                # API client, types, utilities
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## Setup Instructions

### 🐳 Quick Start with Docker (Recommended)

**Easiest way to get started in 3 minutes!**

```bash
# Copy environment file
cp .env.docker .env

# Start all services
docker-compose up -d --build

# Create admin user
docker-compose exec backend python manage.py createsuperuser

# Access at http://localhost:3000
```

✅ That's it! See [DOCKER_QUICKSTART.md](DOCKER_QUICKSTART.md) for details.

📖 Full Docker documentation: [DOCKER_SETUP.md](DOCKER_SETUP.md)

---

### Manual Setup (Alternative)

If you prefer to run without Docker:

**Prerequisites:**
- Python 3.10 or higher
- Node.js 18 or higher
- PostgreSQL 14 or higher
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv venv

   # On Windows
   venv\Scripts\activate

   # On Mac/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   psql -U postgres
   CREATE DATABASE homeocare_db;
   \q
   ```

5. **Configure environment variables**
   ```bash
   # Copy example env file
   copy .env.example .env    # Windows
   cp .env.example .env      # Mac/Linux

   # Edit .env and update:
   # - SECRET_KEY (generate a new one)
   # - DATABASE credentials
   # - OPENAI_API_KEY (optional, mock will be used if not set)
   ```

6. **Run migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

7. **Create superuser (admin)**
   ```bash
   python manage.py createsuperuser
   ```

8. **Start the backend server**
   ```bash
   python manage.py runserver
   ```

   Backend will run at: http://localhost:8000

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Copy example env file
   copy .env.example .env.local    # Windows
   cp .env.example .env.local      # Mac/Linux

   # Default API URL is http://localhost:8000/api
   # Edit .env.local if you need to change it
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

   Frontend will run at: http://localhost:3000

## First-Time Usage

1. **Register a doctor account**
   - Go to http://localhost:3000
   - Click "Register"
   - Fill in your details (username, email, password, etc.)
   - Submit the form

2. **Login**
   - Use your credentials to log in
   - You'll be redirected to the dashboard

3. **Add patients**
   - Navigate to "Patients" → "Add New Patient"
   - Fill in patient details
   - Save

4. **Create consultations**
   - Go to patient detail page
   - Click "New Consultation"
   - Enter consultation notes
   - Save consultation

5. **Use AI Analysis**
   - Open a consultation
   - Click "Run AI Analysis"
   - Review AI suggestions for symptoms, rubrics, and remedies
   - Enter final prescribed remedies

6. **Create invoices**
   - From consultation detail page
   - Click "Create Invoice"
   - Add line items (services and prices)
   - Submit

7. **Download or Print invoices**
   - Open invoice detail page
   - Click "Download PDF" to get PDF file
   - Click "Print Invoice" to print from browser

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login (returns JWT tokens)
- `POST /api/auth/refresh/` - Refresh access token
- `GET /api/auth/me/` - Get current user

### Patients
- `GET /api/patients/` - List all patients
- `POST /api/patients/` - Create patient
- `GET /api/patients/{id}/` - Get patient details
- `PATCH /api/patients/{id}/` - Update patient
- `DELETE /api/patients/{id}/` - Delete patient

### Consultations
- `GET /api/consultations/` - List all consultations
- `POST /api/consultations/` - Create consultation
- `GET /api/consultations/{id}/` - Get consultation details
- `PATCH /api/consultations/{id}/` - Update consultation
- `POST /api/consultations/{id}/analyze/` - Run AI analysis
- `POST /api/consultations/preview_analysis/` - Preview AI analysis

### Invoices
- `GET /api/invoices/` - List all invoices
- `POST /api/invoices/create/` - Create invoice
- `GET /api/invoices/{id}/` - Get invoice details
- `PATCH /api/invoices/{id}/` - Update invoice
- `GET /api/invoices/{id}/pdf/` - Download invoice PDF
- `GET /api/invoices/{id}/html/` - Get print-friendly HTML

## AI Assistant

The AI assistant provides:
- **Summary** of consultation notes
- **Key symptoms** extraction
- **Suggested rubrics** for repertorization
- **Suggested remedies** based on symptoms

### Mock Mode (Default)
By default, the AI uses a keyword-based mock system for offline development. It analyzes notes for common symptoms and provides reasonable suggestions.

### OpenAI Integration
To use real OpenAI API:
1. Get an API key from https://platform.openai.com
2. Add to `backend/.env`:
   ```
   OPENAI_API_KEY=sk-your-api-key-here
   ```
3. Restart the backend server

## PDF Generation

Invoices can be downloaded as professionally formatted PDF files using ReportLab. The PDF includes:
- Clinic information
- Invoice number and date
- Patient details
- Consultation information
- Prescribed remedies
- Itemized billing
- Total amount

## Print Functionality

All invoice pages support browser printing with:
- Print-friendly CSS
- Clean layout without navigation
- Professional formatting
- `window.print()` integration

## Development Notes

### Database Migrations
When you modify models:
```bash
python manage.py makemigrations
python manage.py migrate
```

### Admin Panel
Access Django admin at: http://localhost:8000/admin
- Use superuser credentials
- Manage all data directly

### API Testing
Use tools like Postman or curl to test API endpoints:
```bash
# Example: Login
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"doctor1","password":"your-password"}'
```

## Troubleshooting

### Backend Issues

**Database connection error**
- Verify PostgreSQL is running
- Check DATABASE credentials in `.env`
- Ensure database exists

**Module not found**
- Activate virtual environment
- Run `pip install -r requirements.txt`

### Frontend Issues

**API connection error**
- Verify backend is running on port 8000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

**Build errors**
- Delete `node_modules` and `.next`
- Run `npm install` again
- Clear npm cache: `npm cache clean --force`

## Production Deployment

### Backend
1. Set `DEBUG=False` in settings
2. Configure production database
3. Set strong `SECRET_KEY`
4. Configure `ALLOWED_HOSTS`
5. Collect static files: `python manage.py collectstatic`
6. Use production WSGI server (gunicorn, uWSGI)
7. Set up HTTPS with reverse proxy (nginx)

### Frontend
1. Build production bundle: `npm run build`
2. Start production server: `npm start`
3. Or deploy to Vercel/Netlify
4. Update `NEXT_PUBLIC_API_URL` to production API

## License

This is an MVP project for educational and development purposes.

## Support

For issues or questions, please create an issue in the repository.
