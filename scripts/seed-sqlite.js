#!/usr/bin/env node

/**
 * Direct SQLite Seed Script for Strapi E-commerce App
 * Usage: npm run seed
 */

'use strict';

const Database = require('better-sqlite3');
const path = require('path');
const { faker } = require('@faker-js/faker');

async function main() {
  console.log('🌱 Starting SQLite seed process...');
  
  // Connect to SQLite database
  const dbPath = path.join(__dirname, '..', '.tmp', 'data.db');
  const db = new Database(dbPath);
  
  console.log(`📁 Connected to database: ${dbPath}`);

  try {
    // Helper function to insert data safely
    const insertData = (table, data) => {
      const columns = Object.keys(data);
      const placeholders = columns.map(() => '?').join(', ');
      const sql = `INSERT OR IGNORE INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;
      const stmt = db.prepare(sql);
      return stmt.run(...Object.values(data));
    };

    // Helper function to get existing data
    const getData = (table, where = '') => {
      const sql = `SELECT * FROM ${table} ${where}`;
      return db.prepare(sql).all();
    };

    // Create categories
    console.log('📂 Creating categories...');
    const categories = [
      { name: 'Clothing', slug: 'clothing', description: 'Fashion and apparel for all ages' },
      { name: 'Electronics', slug: 'electronics', description: 'Latest gadgets and electronic devices' },
      { name: 'Home & Garden', slug: 'home-garden', description: 'Everything for your home and garden' },
      { name: 'Sports & Fitness', slug: 'sports-fitness', description: 'Sports equipment and fitness gear' },
      { name: 'Books & Media', slug: 'books-media', description: 'Books, movies, and digital media' },
    ];

    categories.forEach((category, index) => {
      try {
        const categoryData = {
          document_id: faker.string.uuid(),
          name: category.name,
          slug: category.slug,
          description: category.description,
          locale: 'en',
          published_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        insertData('categories', categoryData);
        console.log(`✅ Created category: ${category.name}`);
      } catch (error) {
        console.log(`ℹ️ Category ${category.name} might already exist`);
      }
    });

    // Get created categories for relations
    const createdCategories = getData('categories');
    
    // Create subcategories
    console.log('📁 Creating subcategories...');
    const subcategoryData = {
      'Clothing': ['T-Shirts', 'Jeans', 'Dresses', 'Shoes', 'Accessories'],
      'Electronics': ['Smartphones', 'Laptops', 'Headphones', 'Cameras', 'Gaming'],
      'Home & Garden': ['Furniture', 'Kitchen', 'Decor', 'Garden Tools', 'Lighting'],
      'Sports & Fitness': ['Gym Equipment', 'Outdoor Gear', 'Team Sports', 'Fitness Apparel'],
      'Books & Media': ['Fiction', 'Non-Fiction', 'Movies', 'Music', 'E-books'],
    };

    createdCategories.forEach(category => {
      const subs = subcategoryData[category.name] || [];
      subs.forEach(subName => {
        try {
          const subcategoryDocId = faker.string.uuid();
          const subcategoryData = {
            document_id: subcategoryDocId,
            name: subName,
            slug: subName.toLowerCase().replace(/\s+/g, '-'),
            locale: 'en',
            published_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          const result = insertData('subcategories', subcategoryData);
          
          // Create relation in subcategories_category_lnk table
          if (result.lastInsertRowid) {
            insertData('subcategories_category_lnk', {
              subcategory_id: result.lastInsertRowid,
              category_id: category.id
            });
          }
          
          console.log(`✅ Created subcategory: ${subName}`);
        } catch (error) {
          console.log(`ℹ️ Subcategory ${subName} might already exist`);
        }
      });
    });

    // Create products
    console.log('🛍️ Creating products...');
    const productNames = {
      'T-Shirts': ['Classic Cotton Tee', 'Vintage Band Shirt', 'Premium Polo', 'Graphic Print Tee'],
      'Jeans': ['Slim Fit Denim', 'Relaxed Straight Jeans', 'High-Waist Skinny', 'Distressed Boyfriend'],
      'Smartphones': ['Pro Max 256GB', 'Galaxy Ultra', 'Pixel Premium', 'iPhone Standard'],
      'Laptops': ['MacBook Pro 16"', 'ThinkPad X1 Carbon', 'Dell XPS 13', 'Gaming Laptop RTX'],
      'Furniture': ['Modern Sofa Set', 'Oak Dining Table', 'Ergonomic Office Chair', 'Storage Cabinet'],
    };

    const existingSubcategories = getData('subcategories');
    
    existingSubcategories.forEach(subcategory => {
      const names = productNames[subcategory.name] || [
        `Premium ${subcategory.name}`,
        `Classic ${subcategory.name}`,
        `Modern ${subcategory.name}`,
      ];
      
      names.forEach(name => {
        try {
          const productDocId = faker.string.uuid();
          const productData = {
            document_id: productDocId,
            name,
            slug: name.toLowerCase().replace(/\s+/g, '-'),
            price: parseFloat(faker.commerce.price({ min: 10, max: 2000, dec: 2 })),
            sku: faker.string.alphanumeric(8).toUpperCase(),
            description: faker.commerce.productDescription(),
            size: faker.helpers.arrayElement(['S', 'M', 'L', 'XL', 'XXL']),
            gender: faker.helpers.arrayElement(['Men', 'Women', 'Boys', 'Girls', 'Kids']),
            stock: faker.number.int({ min: 5, max: 100 }),
            is_featured: faker.datatype.boolean(0.2) ? 1 : 0,
            locale: 'en',
            published_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          const result = insertData('products', productData);
          
          // Create relation in products_subcategory_lnk table
          if (result.lastInsertRowid) {
            insertData('products_subcategory_lnk', {
              product_id: result.lastInsertRowid,
              subcategory_id: subcategory.id
            });
          }
          
          console.log(`✅ Created product: ${name}`);
        } catch (error) {
          console.log(`ℹ️ Product ${name} might already exist`);
        }
      });
    });

    // Create coupons
    console.log('🎫 Creating coupons...');
    const coupons = [
      { code: 'WELCOME10', description: 'Welcome discount for new users', discount_type: 'percentage', discount_value: 10, min_order_value: 500 },
      { code: 'SAVE20', description: '20% off on orders above 1000', discount_type: 'percentage', discount_value: 20, min_order_value: 1000 },
      { code: 'FLAT100', description: 'Flat 100 off', discount_type: 'flat', discount_value: 100, min_order_value: 800 },
      { code: 'MEGA50', description: 'Mega sale 50% off', discount_type: 'percentage', discount_value: 50, min_order_value: 2000 },
    ];

    coupons.forEach((coupon) => {
      try {
        const couponData = {
          document_id: faker.string.uuid(),
          code: coupon.code,
          description: coupon.description,
          discount_type: coupon.discount_type,
          discount_value: coupon.discount_value,
          min_order_value: coupon.min_order_value,
          is_active: 1,
          valid_from: new Date().toISOString(),
          valid_to: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: faker.number.int({ min: 50, max: 500 }),
          used_count: 0,
          locale: 'en',
          published_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        insertData('coupons', couponData);
        console.log(`✅ Created coupon: ${coupon.code}`);
      } catch (error) {
        console.log(`ℹ️ Coupon ${coupon.code} might already exist`);
      }
    });

    // Get counts for summary
    const categoryCount = getData('categories').length;
    const subcategoryCount = getData('subcategories').length;
    const productCount = getData('products').length;
    const couponCount = getData('coupons').length;

    console.log('\n🎉 Seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   📂 Categories: ${categoryCount}`);
    console.log(`   📁 Subcategories: ${subcategoryCount}`);
    console.log(`   🛍️ Products: ${productCount}`);
    console.log(`   🎫 Coupons: ${couponCount}`);

    console.log('\n💡 Sample Coupons:');
    coupons.forEach(coupon => {
      console.log(`   ${coupon.code} - ${coupon.description}`);
    });

    console.log('\n📝 Note: To create admin users and other data, please use the Strapi admin panel.');
    console.log('   Start your server with: npm run develop');
    console.log('   Then visit: http://localhost:1337/admin');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  } finally {
    db.close();
    console.log('\n✅ Database connection closed');
  }
}

// Run the main function
main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});