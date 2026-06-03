/**
 * Script para migrar datos de SQLite a PostgreSQL
 * Uso: node backend/scripts/migrate-sqlite-to-pg.js
 *
 * Paso a paso:
 * 1. Cambiar DATABASE_URL a PostgreSQL en .env
 * 2. Ejecutar migraciones: npx prisma migrate deploy
 * 3. Ejecutar este script: node backend/scripts/migrate-sqlite-to-pg.js
 */

const Database = require('better-sqlite3');
const { PrismaClient } = require('@prisma/client');
const path = require('path');

const pgClient = new PrismaClient();

// Obtener ruta a db.sqlite - ajustar según tu estructura
const dbPath = path.join(__dirname, '..', 'db.sqlite');

async function migrate() {
  console.log('\n📦 Iniciando migración SQLite → PostgreSQL...\n');
  console.log(`📁 SQLite DB: ${dbPath}\n`);

  let sqliteDb;

  try {
    // Conectar a SQLite
    sqliteDb = new Database(dbPath, { readonly: true });

    // 1. Migrar Business
    console.log('📋 Migrando Business...');
    try {
      const businesses = sqliteDb.prepare('SELECT * FROM Business').all();
      for (const biz of businesses) {
        await pgClient.business.create({
          data: {
            id: biz.id,
            publicId: biz.publicId,
            name: biz.name,
            email: biz.email,
            phone: biz.phone,
            address: biz.address,
            hours: biz.hours,
            createdAt: new Date(biz.createdAt),
          },
        });
      }
      console.log(`✅ ${businesses.length} Business migrados\n`);
    } catch (err) {
      console.log(`⚠️  Business: ${err.message}\n`);
    }

    // 2. Migrar Users
    console.log('👥 Migrando Users...');
    try {
      const users = sqliteDb.prepare('SELECT * FROM User').all();
      for (const user of users) {
        await pgClient.user.create({
          data: {
            id: user.id,
            email: user.email,
            password: user.password,
            role: user.role,
            businessId: user.businessId,
            createdAt: new Date(user.createdAt),
          },
        });
      }
      console.log(`✅ ${users.length} Users migrados\n`);
    } catch (err) {
      console.log(`⚠️  Users: ${err.message}\n`);
    }

    // 3. Migrar Categories
    console.log('📁 Migrando Categories...');
    try {
      const categories = sqliteDb.prepare('SELECT * FROM Category').all();
      for (const cat of categories) {
        await pgClient.category.create({
          data: {
            id: cat.id,
            name: cat.name,
            description: cat.description,
            businessId: cat.businessId,
            createdAt: new Date(cat.createdAt),
          },
        });
      }
      console.log(`✅ ${categories.length} Categories migrados\n`);
    } catch (err) {
      console.log(`⚠️  Categories: ${err.message}\n`);
    }

    // 4. Migrar Products
    console.log('🛍️  Migrando Products...');
    try {
      const products = sqliteDb.prepare('SELECT * FROM Product').all();
      for (const prod of products) {
        await pgClient.product.create({
          data: {
            id: prod.id,
            name: prod.name,
            sku: prod.sku,
            description: prod.description,
            price: prod.price,
            inventory: prod.inventory,
            categoryId: prod.categoryId,
            businessId: prod.businessId,
            createdAt: new Date(prod.createdAt),
          },
        });
      }
      console.log(`✅ ${products.length} Products migrados\n`);
    } catch (err) {
      console.log(`⚠️  Products: ${err.message}\n`);
    }

    // 5. Migrar StockMovements
    console.log('📊 Migrando StockMovements...');
    try {
      const movements = sqliteDb.prepare('SELECT * FROM StockMovement').all();
      for (const mov of movements) {
        await pgClient.stockMovement.create({
          data: {
            id: mov.id,
            productId: mov.productId,
            change: mov.change,
            previousStock: mov.previousStock,
            newStock: mov.newStock,
            reason: mov.reason,
            businessId: mov.businessId,
            createdAt: new Date(mov.createdAt),
          },
        });
      }
      console.log(`✅ ${movements.length} StockMovements migrados\n`);
    } catch (err) {
      console.log(`⚠️  StockMovements: ${err.message}\n`);
    }

    // 6. Migrar Conversations
    console.log('💬 Migrando Conversations...');
    try {
      const conversations = sqliteDb.prepare('SELECT * FROM Conversation').all();
      for (const conv of conversations) {
        await pgClient.conversation.create({
          data: {
            id: conv.id,
            businessId: conv.businessId,
            sessionId: conv.sessionId,
            visitorName: conv.visitorName,
            visitorEmail: conv.visitorEmail,
            status: conv.status,
            requiresHuman: conv.requiresHuman === 1,
            createdAt: new Date(conv.createdAt),
            updatedAt: new Date(conv.updatedAt),
          },
        });
      }
      console.log(`✅ ${conversations.length} Conversations migrados\n`);
    } catch (err) {
      console.log(`⚠️  Conversations: ${err.message}\n`);
    }

    // 7. Migrar ConversationMessages
    console.log('💬 Migrando ConversationMessages...');
    try {
      const messages = sqliteDb.prepare('SELECT * FROM ConversationMessage').all();
      for (const msg of messages) {
        await pgClient.conversationMessage.create({
          data: {
            id: msg.id,
            conversationId: msg.conversationId,
            sender: msg.sender,
            text: msg.text,
            createdAt: new Date(msg.createdAt),
          },
        });
      }
      console.log(`✅ ${messages.length} ConversationMessages migrados\n`);
    } catch (err) {
      console.log(`⚠️  ConversationMessages: ${err.message}\n`);
    }

    // 8. Migrar WidgetSettings
    console.log('⚙️  Migrando WidgetSettings...');
    try {
      const settings = sqliteDb.prepare('SELECT * FROM WidgetSetting').all();
      for (const setting of settings) {
        await pgClient.widgetSetting.create({
          data: {
            id: setting.id,
            businessId: setting.businessId,
            primaryColor: setting.primaryColor,
            position: setting.position,
            initialMessage: setting.initialMessage,
            title: setting.title,
            agentName: setting.agentName,
            showBranding: setting.showBranding === 1,
            createdAt: new Date(setting.createdAt),
            updatedAt: new Date(setting.updatedAt),
          },
        });
      }
      console.log(`✅ ${settings.length} WidgetSettings migrados\n`);
    } catch (err) {
      console.log(`⚠️  WidgetSettings: ${err.message}\n`);
    }

    // 9. Migrar KnowledgeDocuments
    console.log('📚 Migrando KnowledgeDocuments...');
    try {
      const docs = sqliteDb.prepare('SELECT * FROM KnowledgeDocument').all();
      for (const doc of docs) {
        await pgClient.knowledgeDocument.create({
          data: {
            id: doc.id,
            businessId: doc.businessId,
            title: doc.title,
            type: doc.type,
            status: doc.status,
            fileName: doc.fileName,
            storedName: doc.storedName,
            notes: doc.notes,
            url: doc.url,
            createdAt: new Date(doc.createdAt),
          },
        });
      }
      console.log(`✅ ${docs.length} KnowledgeDocuments migrados\n`);
    } catch (err) {
      console.log(`⚠️  KnowledgeDocuments: ${err.message}\n`);
    }

    console.log('✨ ¡Migración completada exitosamente!');
    console.log('📝 Verifica que todos los datos fueron migrados correctamente.\n');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    process.exit(1);
  } finally {
    if (sqliteDb) sqliteDb.close();
    await pgClient.$disconnect();
  }
}

migrate();
