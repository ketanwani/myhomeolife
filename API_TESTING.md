# HomeoCare API Testing Guide

Complete guide for testing the HomeoCare API endpoints.

## Tools

- **curl** - Command line
- **Postman** - GUI client
- **HTTPie** - Modern CLI
- **Python requests** - Scripting

## Base URL

```
http://localhost:8000/api
```

## Health Check

### Check Application Health

```bash
# No authentication required
curl http://localhost:8000/health/

# Response
{
  "status": "healthy",
  "service": "homeocare-backend",
  "version": "1.0.0",
  "database": "connected"
}
```

### System Information

```bash
curl http://localhost:8000/api/system/
```

## Authentication

### Register New User

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "doctor1",
    "email": "doctor1@example.com",
    "password": "securepass123",
    "password_confirm": "securepass123",
    "first_name": "Dr. John",
    "last_name": "Doe"
  }'

# Response
{
  "user": {
    "id": 1,
    "username": "doctor1",
    "email": "doctor1@example.com",
    "first_name": "Dr. John",
    "last_name": "Doe"
  },
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Login

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "doctor1",
    "password": "securepass123"
  }'

# Response
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Get Current User

```bash
# Save token from login
TOKEN="your-access-token-here"

curl http://localhost:8000/api/auth/me/ \
  -H "Authorization: Bearer $TOKEN"

# Response
{
  "id": 1,
  "username": "doctor1",
  "email": "doctor1@example.com",
  "first_name": "Dr. John",
  "last_name": "Doe"
}
```

### Refresh Token

```bash
curl -X POST http://localhost:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d '{
    "refresh": "your-refresh-token"
  }'

# Response
{
  "access": "new-access-token"
}
```

## Patients

### List All Patients

```bash
curl http://localhost:8000/api/patients/ \
  -H "Authorization: Bearer $TOKEN"

# Response
[
  {
    "id": 1,
    "name": "Sarah Johnson",
    "age": 35,
    "gender": "F",
    "phone": "555-0101",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

### Create Patient

```bash
curl -X POST http://localhost:8000/api/patients/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sarah Johnson",
    "age": 35,
    "gender": "F",
    "phone": "555-0101",
    "address": "123 Oak Street, Springfield",
    "notes": "Regular patient, prefers natural remedies"
  }'

# Response
{
  "id": 1,
  "name": "Sarah Johnson",
  "age": 35,
  "gender": "F",
  "phone": "555-0101",
  "address": "123 Oak Street, Springfield",
  "notes": "Regular patient, prefers natural remedies",
  "doctor": 1,
  "doctor_name": "Dr. John Doe",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

### Get Patient Details

```bash
curl http://localhost:8000/api/patients/1/ \
  -H "Authorization: Bearer $TOKEN"
```

### Update Patient

```bash
curl -X PATCH http://localhost:8000/api/patients/1/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 36,
    "notes": "Updated notes"
  }'
```

### Delete Patient

```bash
curl -X DELETE http://localhost:8000/api/patients/1/ \
  -H "Authorization: Bearer $TOKEN"
```

## Consultations

### List All Consultations

```bash
curl http://localhost:8000/api/consultations/ \
  -H "Authorization: Bearer $TOKEN"

# Filter by patient
curl "http://localhost:8000/api/consultations/?patient_id=1" \
  -H "Authorization: Bearer $TOKEN"
```

### Create Consultation

```bash
curl -X POST http://localhost:8000/api/consultations/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patient": 1,
    "consultation_date": "2024-01-15T14:30:00Z",
    "notes": "Patient complains of severe headache for 3 days.\nPain is throbbing, worse in morning.\nAccompanied by nausea and sensitivity to light.",
    "diagnosis": "Migraine headache"
  }'
```

### Get Consultation Details

```bash
curl http://localhost:8000/api/consultations/1/ \
  -H "Authorization: Bearer $TOKEN"
```

### Run AI Analysis

```bash
curl -X POST http://localhost:8000/api/consultations/1/analyze/ \
  -H "Authorization: Bearer $TOKEN"

# Response
{
  "id": 1,
  "patient": 1,
  "consultation_date": "2024-01-15T14:30:00Z",
  "notes": "Patient complains of severe headache...",
  "diagnosis": "Migraine headache",
  "ai_summary": "Patient presents with symptoms...",
  "ai_key_symptoms": ["Headache", "Nausea", "Photophobia"],
  "ai_suggested_rubrics": [
    "HEAD - PAIN - general",
    "STOMACH - NAUSEA"
  ],
  "ai_suggested_remedies": ["Belladonna", "Bryonia", "Nux Vomica"]
}
```

### Preview AI Analysis (without saving)

```bash
curl -X POST http://localhost:8000/api/consultations/preview_analysis/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "Patient has fever and cough for 2 days"
  }'
```

### Update Consultation with Prescribed Remedies

```bash
curl -X PATCH http://localhost:8000/api/consultations/1/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "final_prescribed_remedies": ["Belladonna 30C", "Nux Vomica 200C"]
  }'
```

## Invoices

### List All Invoices

```bash
curl http://localhost:8000/api/invoices/ \
  -H "Authorization: Bearer $TOKEN"

# Filter by patient
curl "http://localhost:8000/api/invoices/?patient_id=1" \
  -H "Authorization: Bearer $TOKEN"
```

### Create Invoice

```bash
curl -X POST http://localhost:8000/api/invoices/create/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "consultation_id": 1,
    "line_items": [
      {"name": "Initial Consultation", "price": 100.00},
      {"name": "Remedies - Belladonna 30C", "price": 25.00},
      {"name": "Remedies - Nux Vomica 200C", "price": 30.00}
    ],
    "description": "Services for consultation on 2024-01-15",
    "status": "unpaid"
  }'

# Response
{
  "id": 1,
  "invoice_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "consultation": 1,
  "patient": 1,
  "date": "2024-01-15T15:00:00Z",
  "amount": "155.00",
  "description": "Services for consultation on 2024-01-15",
  "line_items": [
    {"name": "Initial Consultation", "price": 100.00},
    {"name": "Remedies - Belladonna 30C", "price": 25.00},
    {"name": "Remedies - Nux Vomica 200C", "price": 30.00}
  ],
  "status": "unpaid"
}
```

### Get Invoice Details

```bash
curl http://localhost:8000/api/invoices/1/ \
  -H "Authorization: Bearer $TOKEN"
```

### Download Invoice PDF

```bash
curl http://localhost:8000/api/invoices/1/pdf/ \
  -H "Authorization: Bearer $TOKEN" \
  --output invoice.pdf

# Opens in browser
open http://localhost:8000/api/invoices/1/pdf/
```

### Get Print-Friendly HTML

```bash
curl http://localhost:8000/api/invoices/1/html/ \
  -H "Authorization: Bearer $TOKEN"
```

### Update Invoice Status

```bash
curl -X PATCH http://localhost:8000/api/invoices/1/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "paid"
  }'
```

## Postman Collection

### Import to Postman

1. Create new Collection "HomeoCare API"
2. Add environment variables:
   - `base_url`: http://localhost:8000/api
   - `token`: (will be set after login)

3. Create requests using examples above
4. Set Authorization: Bearer Token → `{{token}}`

### Sample Postman Request

```json
{
  "info": {
    "name": "HomeoCare API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"doctor1\",\n  \"password\": \"securepass123\"\n}"
            },
            "url": "{{base_url}}/auth/login/"
          }
        }
      ]
    }
  ]
}
```

## Python Requests Example

```python
import requests

BASE_URL = "http://localhost:8000/api"

# Login
response = requests.post(f"{BASE_URL}/auth/login/", json={
    "username": "doctor1",
    "password": "securepass123"
})
token = response.json()["access"]

# Set headers
headers = {"Authorization": f"Bearer {token}"}

# Create patient
patient_data = {
    "name": "Sarah Johnson",
    "age": 35,
    "gender": "F",
    "phone": "555-0101"
}
response = requests.post(
    f"{BASE_URL}/patients/",
    json=patient_data,
    headers=headers
)
print(response.json())

# List patients
response = requests.get(f"{BASE_URL}/patients/", headers=headers)
print(response.json())
```

## HTTPie Examples

```bash
# Install HTTPie
pip install httpie

# Login
http POST http://localhost:8000/api/auth/login/ username=doctor1 password=securepass123

# Create patient (with token)
http POST http://localhost:8000/api/patients/ \
  Authorization:"Bearer $TOKEN" \
  name="Sarah Johnson" \
  age:=35 \
  gender=F \
  phone="555-0101"

# List patients
http http://localhost:8000/api/patients/ Authorization:"Bearer $TOKEN"
```

## Testing with Demo Data

```bash
# Seed demo data
docker-compose exec backend python manage.py seed_demo_data

# Or without Docker
cd backend
python manage.py seed_demo_data

# Login with demo account
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "demo_doctor",
    "password": "demo123"
  }'
```

## Error Responses

### 400 Bad Request

```json
{
  "field_name": ["Error message"]
}
```

### 401 Unauthorized

```json
{
  "detail": "Given token not valid for any token type"
}
```

### 403 Forbidden

```json
{
  "error": "You do not have permission to access this resource"
}
```

### 404 Not Found

```json
{
  "detail": "Not found."
}
```

### 500 Server Error

```json
{
  "error": "Internal server error"
}
```

## Rate Limiting

Currently no rate limiting is implemented. For production, consider adding django-ratelimit.

## CORS

Frontend at http://localhost:3000 is whitelisted by default. Update `CORS_ALLOWED_ORIGINS` in settings for production.

---

**Happy Testing! 🧪**
