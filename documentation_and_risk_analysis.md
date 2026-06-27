# E-commerce Application V1 Documentation & Risk Analysis

## 1. System Overview

This e-commerce application is a full-stack MERN (MongoDB, Express, React, Node.js) platform designed to support multi-vendor operations. It provides role-based interfaces for Customers, Sellers, and Admins.

### Core Architecture
- **Frontend**: Built with React and Vite. Styled with Tailwind CSS for modern, responsive, and dynamic UI designs.
- **Backend**: Node.js and Express.js REST API.
- **Database**: MongoDB with Mongoose ODM for structured data modeling (Users, Products, Orders, Carts, etc.).
- **Authentication**: JWT-based authentication with role-based access control (RBAC).

---

## 2. Order & Inventory Lifecycle Workflow

The following flowchart illustrates the state machine of an order and how it dynamically affects the product database inventory at different stages.

```mermaid
flowchart TD
    %% Styling
    classDef action fill:#e1f5fe,stroke:#0288d1,stroke-width:2px,color:#01579b,font-weight:bold
    classDef stateNode fill:#f3e5f5,stroke:#8e24aa,stroke-width:2px,color:#4a148c,font-weight:bold
    classDef db fill:#e8f5e9,stroke:#388e3c,stroke-width:2px,color:#1b5e20,font-weight:bold
    classDef terminal fill:#ffebee,stroke:#d32f2f,stroke-width:2px,color:#b71c1c,font-weight:bold

    Start([Customer Adds to Cart]) --> Checkout(Checkout & Place Order):::action
    Checkout --> DeductStock[(DB: Deduct Quantity from Stock)]:::db
    DeductStock --> StatusOrdered(Status: Ordered):::stateNode
    
    %% Forward Flow (Seller)
    StatusOrdered -- Seller Action --> StatusPacked(Status: Packed):::stateNode
    StatusPacked -- Seller Action --> StatusShipped(Status: Shipped):::stateNode
    StatusShipped -- Seller Action --> StatusDelivered(Status: Delivered):::stateNode
    
    %% Returns (Customer)
    StatusDelivered -- Customer Clicks 'Return Item' --> StatusReturned(Status: Returned):::terminal
    StatusReturned --> RestoreStock[(DB: Restore Quantity to Stock)]:::db
    
    %% Cancellations
    StatusOrdered -- Customer or Seller Cancels --> StatusCancelled(Status: Cancelled):::terminal
    StatusPacked -- Customer or Seller Cancels --> StatusCancelled
    StatusCancelled --> RestoreStock
```

---

## 3. Key Features (Current Version)

### 2.1 Customer Features
- **Product Discovery**: Browse products, view details, select variants (size, color).
- **Cart & Checkout**: Add items to cart, select shipping/billing addresses, place orders.
- **Order Management**: 
  - View order history and detailed invoices on the Dashboard and Order Success page.
  - **Cancel Orders**: Customers can cancel an entire order before it ships.
  - **Return Items**: Customers can initiate returns for individual items once marked as "Delivered".

### 2.2 Seller Features
- **Product Management**: Create, update, and manage inventory for their specific storefront.
- **Order Processing Dashboard**: 
  - View items ordered from their catalog.
  - Update item fulfillment statuses (`ordered` -> `packed` -> `shipped` -> `delivered`).
  - Terminal states (`delivered`, `cancelled`, `returned`) strictly lock the UI to prevent illegal state changes.

### 2.3 Dynamic Inventory Management
- **Stock Reservation**: Product stock is dynamically decremented at the exact moment of order creation.
- **Stock Restoration**: Stock is automatically replenished (incremented) if:
  1. A customer cancels an order.
  2. A seller cancels a specific item.
  3. A customer returns a delivered item.

---

## 3. Risk Analysis

> [!WARNING]
> While the current version has robust features, there are several business and technical risks that must be monitored or addressed before a large-scale production launch.

### 3.1 Business Logic & Fraud Risks
- **Instant Returns**: Currently, clicking "Return Item" instantly marks the item as returned and replenishes the stock. 
  - *Risk*: Malicious users could order items, instantly "return" them to get refunded/replenished without actually shipping the physical item back.
  - *Mitigation*: Introduce an RMA (Return Merchandise Authorization) state (e.g., `return_requested`). Stock and refunds should only be issued after the seller physically receives the return.
- **Race Conditions in Inventory**: 
  - *Risk*: Two users buying the last unit of stock at the exact same millisecond might result in negative stock if not handled with database transactions.
  - *Mitigation*: Implement MongoDB Transactions or Optimistic Concurrency Control (OCC) during the `createOrder` checkout phase.

### 3.2 Security Risks
- **Payment Gateway Placeholder**:
  - *Risk*: The system currently has a 'pending' state and references 'cod' (Cash on Delivery). If online payments (e.g., Razorpay/Stripe) are integrated, Webhook security must be impenetrable.
  - *Mitigation*: Implement strict HMAC signature verification on all payment webhooks to prevent spoofed "Paid" statuses.
- **API Abuse**:
  - *Risk*: Bad actors could spam the `/api/v1/orders` creation endpoint to deplete competitor stock.
  - *Mitigation*: Implement rate limiting per IP address or user account, especially on checkout and cart routes.

### 3.3 Data Integrity Risks
- **Orphaned References**:
  - *Risk*: If a seller deletes a product that is currently in a customer's cart, the cart might crash when attempting to populate the product.
  - *Mitigation*: Implement soft deletes (`isDeleted: true`) for products instead of hard deleting them from the database, ensuring historical order data remains intact.

---

## 4. Recommendations for Next Version (V2)

> [!TIP]
> To elevate the platform to an enterprise grade, consider prioritizing the following features in the next sprint:

1. **RMA Workflow**: Build a dedicated "Returns Dashboard" for sellers to approve returns and log tracking numbers for return labels.
2. **Email Notifications**: Integrate a transactional email service (like SendGrid or AWS SES) to email customers when a seller updates their item status to "Shipped" or "Delivered".
3. **Database Transactions**: Wrap the cart clearing and order creation logic in a Mongoose session to ensure atomicity (if one fails, everything rolls back).
