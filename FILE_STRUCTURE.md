# HomeoCare - Complete File Structure

## 📁 Directory Tree

```
homeolife/
├── backend/                           # Django Backend
│   ├── homeocare/                    # Main Django Project
│   │   ├── __init__.py
│   │   ├── settings.py               # ⚙️ Django settings, JWT, CORS, DB config
│   │   ├── urls.py                   # 🔗 Main URL routing
│   │   ├── wsgi.py                   # 🌐 WSGI application
│   │   └── asgi.py                   # 🌐 ASGI application
│   │
│   ├── patients/                     # 👤 Patient Management App
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py                 # Patient model
│   │   ├── serializers.py            # Patient + User + Registration serializers
│   │   ├── views.py                  # Patient CRUD + Register + Current User
│   │   ├── urls.py                   # Patient routes
│   │   ├── urls_auth.py              # Auth routes (register, me)
│   │   ├── admin.py                  # Admin panel config
│   │   └── migrations/
│   │       └── __init__.py
│   │
│   ├── consultations/                # 📋 Consultation Management App
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py                 # Consultation model (with AI fields)
│   │   ├── serializers.py            # Consultation + AI serializers
│   │   ├── views.py                  # Consultation CRUD + AI analysis
│   │   ├── urls.py                   # Consultation routes
│   │   ├── admin.py
│   │   └── migrations/
│   │       └── __init__.py
│   │
│   ├── billing/                      # 💰 Billing & Invoice App
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py                 # Invoice model
│   │   ├── serializers.py            # Invoice + CreateInvoice serializers
│   │   ├── views.py                  # Invoice CRUD + PDF/HTML
│   │   ├── pdf_generator.py          # 📄 ReportLab PDF generation
│   │   ├── urls.py                   # Invoice routes
│   │   ├── admin.py
│   │   ├── templates/
│   │   │   └── billing/
│   │   │       └── invoice_print.html  # 🖨️ Print-friendly template
│   │   └── migrations/
│   │       └── __init__.py
│   │
│   ├── ai_assistant/                 # 🤖 AI Analysis Service
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   └── service.py                # Mock AI + OpenAI integration
│   │
│   ├── requirements.txt              # 📦 Python dependencies
│   ├── .env.example                  # 🔧 Environment template
│   └── manage.py                     # Django management script
│
├── frontend/                          # Next.js Frontend
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Home page (redirect)
│   │   ├── globals.css               # 🎨 Global styles + Tailwind utilities
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx              # 🔐 Login page
│   │   │
│   │   ├── register/
│   │   │   └── page.tsx              # ✍️ Registration page
│   │   │
│   │   ├── dashboard/
│   │   │   └── page.tsx              # 📊 Dashboard with stats
│   │   │
│   │   ├── patients/
│   │   │   ├── page.tsx              # 👥 Patient list with search
│   │   │   ├── new/
│   │   │   │   └── page.tsx          # ➕ Add new patient
│   │   │   └── [id]/
│   │   │       └── page.tsx          # 👤 Patient detail + edit + consultations
│   │   │
│   │   ├── consultations/
│   │   │   ├── page.tsx              # 📋 Consultation list
│   │   │   ├── new/
│   │   │   │   └── page.tsx          # ➕ New consultation
│   │   │   └── [id]/
│   │   │       └── page.tsx          # 📝 Consultation detail + AI + remedies
│   │   │
│   │   └── invoices/
│   │       ├── page.tsx              # 💵 Invoice list
│   │       ├── new/
│   │       │   └── page.tsx          # ➕ Create invoice with line items
│   │       └── [id]/
│   │           └── page.tsx          # 🧾 Invoice detail + PDF + Print
│   │
│   ├── components/
│   │   └── Layout.tsx                # 🧩 Main layout with navigation
│   │
│   ├── lib/
│   │   ├── api.ts                    # 🔌 Axios client + all API functions
│   │   ├── auth.ts                   # 🔐 Auth utilities (tokens, etc.)
│   │   └── types.ts                  # 📝 TypeScript interfaces
│   │
│   ├── package.json                  # 📦 NPM dependencies
│   ├── tsconfig.json                 # ⚙️ TypeScript configuration
│   ├── tailwind.config.js            # 🎨 Tailwind CSS config
│   ├── postcss.config.js             # 🎨 PostCSS config
│   ├── next.config.js                # ⚙️ Next.js configuration
│   └── .env.example                  # 🔧 Environment template
│
├── README.md                          # 📖 Main documentation
├── QUICKSTART.md                      # 🚀 5-minute setup guide
├── PROJECT_SUMMARY.md                 # 📋 Complete project overview
├── DEPLOYMENT_CHECKLIST.md            # ✅ Production deployment guide
├── FILE_STRUCTURE.md                  # 📁 This file
└── .gitignore                         # 🚫 Git ignore rules
```

## 📄 File Descriptions

### Backend Files

#### Core Django (`homeocare/`)
| File | Purpose |
|------|---------|
| `settings.py` | Django configuration: database, JWT, CORS, apps, middleware |
| `urls.py` | Main URL routing: maps `/api/` to app URLs |
| `wsgi.py` | WSGI entry point for production servers |
| `asgi.py` | ASGI entry point for async support |

#### Patient App (`patients/`)
| File | Purpose |
|------|---------|
| `models.py` | Patient model: name, age, gender, phone, address, notes |
| `serializers.py` | UserRegistrationSerializer, UserSerializer, PatientSerializer |
| `views.py` | Register, current_user, PatientViewSet (CRUD) |
| `urls.py` | Patient CRUD routes |
| `urls_auth.py` | `/api/auth/register/`, `/api/auth/me/` |
| `admin.py` | Django admin configuration |

#### Consultation App (`consultations/`)
| File | Purpose |
|------|---------|
| `models.py` | Consultation model with AI fields (JSON) |
| `serializers.py` | ConsultationSerializer, AIAnalysisSerializer, AIResponseSerializer |
| `views.py` | ConsultationViewSet + analyze() + preview_analysis() |
| `urls.py` | Consultation CRUD + analysis routes |

#### Billing App (`billing/`)
| File | Purpose |
|------|---------|
| `models.py` | Invoice model with UUID, line_items (JSON) |
| `serializers.py` | InvoiceSerializer, CreateInvoiceSerializer |
| `views.py` | InvoiceViewSet + create_invoice() + pdf() + html() |
| `pdf_generator.py` | ReportLab PDF generation logic |
| `templates/billing/invoice_print.html` | Print-friendly HTML template |
| `urls.py` | Invoice routes including `/create/`, `/{id}/pdf/`, `/{id}/html/` |

#### AI Assistant (`ai_assistant/`)
| File | Purpose |
|------|---------|
| `service.py` | Mock AI (keyword-based) + OpenAI integration |

### Frontend Files

#### App Pages (`app/`)
| File | Purpose |
|------|---------|
| `layout.tsx` | Root layout with metadata |
| `page.tsx` | Redirect to dashboard or login |
| `globals.css` | Tailwind directives + custom utilities |
| `login/page.tsx` | Login form with JWT |
| `register/page.tsx` | Registration form |
| `dashboard/page.tsx` | Stats cards + quick actions |
| `patients/page.tsx` | Patient table with search |
| `patients/new/page.tsx` | Patient creation form |
| `patients/[id]/page.tsx` | Patient detail, edit, delete, consultation history |
| `consultations/page.tsx` | Consultation table |
| `consultations/new/page.tsx` | Consultation creation form |
| `consultations/[id]/page.tsx` | Consultation detail + AI analysis + remedies + invoice creation |
| `invoices/page.tsx` | Invoice table |
| `invoices/new/page.tsx` | Invoice creation with line items |
| `invoices/[id]/page.tsx` | Invoice detail + PDF download + Print |

#### Components (`components/`)
| File | Purpose |
|------|---------|
| `Layout.tsx` | Navigation bar + auth check + main content wrapper |

#### Library (`lib/`)
| File | Purpose |
|------|---------|
| `api.ts` | Axios instance with interceptors + all API functions |
| `auth.ts` | Token management (get, set, clear, isAuthenticated) |
| `types.ts` | TypeScript interfaces for all models |

#### Configuration
| File | Purpose |
|------|---------|
| `package.json` | Dependencies: Next.js, React, Axios, Tailwind |
| `tsconfig.json` | TypeScript compiler options |
| `tailwind.config.js` | Custom colors, theme extensions |
| `postcss.config.js` | Tailwind + Autoprefixer |
| `next.config.js` | Next.js configuration |
| `.env.example` | Environment variable template |

### Documentation Files

| File | Lines | Purpose |
|------|-------|---------|
| `README.md` | 400+ | Complete documentation with setup, API reference, troubleshooting |
| `QUICKSTART.md` | 200+ | 5-minute setup guide with step-by-step instructions |
| `PROJECT_SUMMARY.md` | 500+ | Comprehensive project overview, architecture, features |
| `DEPLOYMENT_CHECKLIST.md` | 400+ | Production deployment guide with Nginx, systemd examples |
| `FILE_STRUCTURE.md` | This file | Complete file structure documentation |

### Configuration Files

| File | Purpose |
|------|---------|
| `.gitignore` | Ignore Python cache, Node modules, env files, build artifacts |
| `backend/.env.example` | Template for Django environment variables |
| `frontend/.env.example` | Template for Next.js environment variables |

## 🔢 Code Statistics

### Backend
- **Total Files**: ~26 Python files
- **Apps**: 4 (patients, consultations, billing, ai_assistant)
- **Models**: 3 (Patient, Consultation, Invoice)
- **API Endpoints**: 20+
- **Lines of Code**: ~2,500

### Frontend
- **Total Files**: ~20 TypeScript/React files
- **Pages**: 11
- **Components**: 1 shared layout
- **API Functions**: 25+
- **Lines of Code**: ~3,500

### Documentation
- **Files**: 5 markdown files
- **Total Lines**: 1,800+

## 🎯 Key Files to Start With

### For Backend Development
1. `backend/homeocare/settings.py` - Configure everything
2. `backend/patients/models.py` - Understand data models
3. `backend/ai_assistant/service.py` - Customize AI logic
4. `backend/billing/pdf_generator.py` - Customize PDF layout

### For Frontend Development
1. `frontend/lib/api.ts` - All API calls
2. `frontend/lib/types.ts` - Type definitions
3. `frontend/components/Layout.tsx` - Navigation and layout
4. `frontend/app/globals.css` - Styling utilities

### For Deployment
1. `README.md` - Complete setup guide
2. `DEPLOYMENT_CHECKLIST.md` - Production deployment
3. `.env.example` files - Configure environments

### For Quick Start
1. `QUICKSTART.md` - Get running in 5 minutes
2. `PROJECT_SUMMARY.md` - Understand the full project

## 📊 File Categories

### Critical Files (Must Not Delete)
- All `models.py` files
- All `urls.py` files
- `settings.py`
- `manage.py`
- `package.json`
- `.env.example` files

### Configuration Files (Customize)
- `.env` files (create from examples)
- `tailwind.config.js`
- Nginx configurations

### Template Files (Customize for Branding)
- `invoice_print.html`
- `pdf_generator.py`
- `globals.css`

### Documentation (Reference)
- All `.md` files

## 🔍 Finding Specific Functionality

| Feature | Backend File | Frontend File |
|---------|--------------|---------------|
| User Registration | `patients/views.py` (register) | `app/register/page.tsx` |
| Login | Django JWT (settings) | `app/login/page.tsx` |
| Patient CRUD | `patients/views.py` | `app/patients/` |
| Consultation CRUD | `consultations/views.py` | `app/consultations/` |
| AI Analysis | `ai_assistant/service.py` | `app/consultations/[id]/page.tsx` |
| Invoice Creation | `billing/views.py` (create_invoice) | `app/invoices/new/page.tsx` |
| PDF Generation | `billing/pdf_generator.py` | `app/invoices/[id]/page.tsx` |
| Print Layout | `billing/templates/billing/invoice_print.html` | `app/invoices/[id]/page.tsx` |
| API Client | N/A | `lib/api.ts` |
| Auth Utilities | N/A | `lib/auth.ts` |

## 🚀 Next Steps

1. **Read QUICKSTART.md** for setup
2. **Browse PROJECT_SUMMARY.md** for overview
3. **Check specific files** based on what you want to modify
4. **Refer to README.md** for detailed API docs
5. **Use DEPLOYMENT_CHECKLIST.md** when going to production

---

This file structure represents a complete, production-ready MVP application! 🎉
