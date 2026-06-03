import { prisma } from '../src/prisma'

async function seed() {
  console.log('🌱 Seeding database...')

  const existingBusiness = await prisma.business.findFirst({
    where: { publicId: 'demo-business' }
  })

  if (!existingBusiness) {
    const business = await prisma.business.create({
      data: {
        publicId: 'demo-business',
        name: 'Demo NEXA',
        email: 'demo@nexa.local',
        phone: '+56912345678',
        address: 'Calle Principal 123, Santiago',
        hours: 'Lun - Vie: 9:00 - 18:00'
      }
    })

    console.log(`✅ Created default business: ${business.name}`)

    // Crear widget setting por defecto
    await prisma.widgetSetting.create({
      data: {
        businessId: business.id,
        primaryColor: '#4F46E5',
        position: 'right',
        initialMessage: 'Hola, soy el asistente de NEXA. ¿En qué puedo ayudarte hoy?',
        title: 'Asistente NEXA',
        agentName: 'NEXA',
        showBranding: true
      }
    })

    console.log('✅ Created widget settings')
  } else {
    console.log('⏭️  Default business already exists, skipping.')
  }

  await prisma.$disconnect()
  console.log('✅ Seed completed!')
}

seed().catch((e) => {
  console.error('❌ Seed failed:', e)
  process.exit(1)
})
