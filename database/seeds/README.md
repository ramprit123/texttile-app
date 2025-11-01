# Database Seeding

Seed your Strapi e-commerce application with realistic test data.

## Installation

The required dependency is already included in package.json:

```bash
npm install @faker-js/faker
```

## Usage

To seed your database with sample data:

```bash
npm run seed
```

**Important**: Make sure your Strapi server is NOT running when you execute the seed command.

## What Gets Created

The seed script creates:

- **Users**: 1 admin user + 20 regular users
- **Categories**: 5 main categories (Clothing, Electronics, etc.)
- **Subcategories**: Multiple subcategories for each category
- **Products**: Realistic products with names, prices, SKUs, descriptions
- **Addresses**: Shipping and billing addresses for users
- **Inventory**: Stock management with sizes, colors, quantities
- **Coupons**: Discount codes with various types and conditions
- **Orders**: Sample orders with different statuses
- **Order Items**: Individual items within orders
- **Reviews**: Product reviews with ratings and comments
- **Carts**: Active shopping carts for some users
- **Wishlists**: User wishlists with saved products
- **Payments**: Payment records for completed orders
- **Shipments**: Shipping information with tracking

## Default Credentials

- **Admin User**:

  - Email: `admin@example.com`
  - Password: `Admin123!`

- **Regular Users**:
  - Password: `User123!` (for all generated users)

## Sample Coupons

- `WELCOME10` - 10% off for new users (min order ₹500)
- `SAVE20` - 20% off on orders above ₹1000
- `FLAT100` - Flat ₹100 off (min order ₹800)
- `MEGA50` - 50% off mega sale (min order ₹2000)

## Notes

- The script uses Faker.js to generate realistic data
- All data is published and ready to use
- Relations between entities are properly maintained
- Stock quantities and inventory are randomized
- Order statuses include pending, processing, shipped, delivered, cancelled

## Customization

You can modify the seed data by editing `seed-data.js`:

- Adjust the number of records created
- Change product categories and names
- Modify user roles and permissions
- Update coupon codes and discounts
- Customize address formats for different regions
