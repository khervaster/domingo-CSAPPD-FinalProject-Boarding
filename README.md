# **DomingoBoardingManagement**

Domingo's Boarding House Management System
**DoManage**
A  full-stack boarding house billing, utility monitoring, and water delivery request portal built for


## **Features**

- **Home Dashboard & Action Tracking:**
    > Summary Cards
        > Total Unpaid Balance
        > Collected / Settled Total
        > Pending Water Deliveries
        > Overdue Items Count
    > Needs Attention Feed
        > Lists overdue bills and active water delivery requests with quick access to record details

- **Boarding House Full CRUD Operations:**
    > Create
    > View (Card Grid & Detail View)
    > Search / Filter
        > By tenant name or room number
        > By bill category and status
    > Group
        > By bill type or month with subtotals
    > Sort
        > By due date or amount
    > Update
    > Delete (with confirmation)

- **Boarding Rent + Utility Billings:**
    Utility & Rent Billing:
        > Track
            > Rent Amount
            > Electricity Bills
            > Water Bills
            > Payment Statuses
            > Due dates of these bills

- **Water Delivery Requests:**
    > Submit + monitor
        > drinking water container delivery requests per room
        > delivery progress statuses

- **Dynamic Rate Configuration:**
    > Management Pricing Controls
        > Update standard utility and delivery pricing from the Records page
        > Automatically pre-fills and calculates bill amounts in the form

- **Access:**
    > For demo purposes, only a button will switch the view between the boarder and the management
    > Adapts available controls, badges, and form options depending on the active role


## **DoManage's Tech Stack**
- **Frontend:** Angular
- **Backend:** Node.js, Express.js, Mongoose, CORS, Dotenv
- **Database:** MongoDB Atlas (Free Tier)


## Local Setup

### 1. Backend (`/backend`)
```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example`:
```env
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=3000
```

### 2. Frontend (`/`)
```bash
npm install
ng serve
npx nodemon -L server.js
```

Open `http://localhost:4200` in your browser.