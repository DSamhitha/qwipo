# Qwipo Backend (Express + SQLite)

## Setup
```bash
cd server
npm install
npm start
```
The server will start at http://localhost:5000

## Endpoints (summary)
- POST /api/customers
- GET /api/customers
- GET /api/customers/:id
- PUT /api/customers/:id
- DELETE /api/customers/:id

- POST /api/customers/:id/addresses
- GET /api/customers/:id/addresses
- PUT /api/addresses/:addressId
- DELETE /api/addresses/:addressId

- PATCH /api/customers/:id/only-one-address
```
