const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const business = await prisma.business.upsert({
      where: { publicId: 'demo-business' },
      update: {},
      create: {
        publicId: 'demo-business',
        name: 'Negocio de prueba'
      }
    });
    console.log('✅ Negocio creado:', business);
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.();
  }
}

main();
