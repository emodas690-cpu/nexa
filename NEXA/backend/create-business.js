const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  try {
    // Buscar negocio existente
    const existing = await prisma.business.findUnique({
      where: { publicId: 'demo-business' }
    })

    let business

    if (existing) {
      console.log('Actualizando negocio existente...')
      business = await prisma.business.update({
        where: { publicId: 'demo-business' },
        data: {
          name: 'Negocio de prueba',
          email: 'demo@nexa.com',
          phone: '+56912345678',
          address: 'Calle Principal 123, Santiago',
          hours: 'Lun - Vie: 9:00 - 18:00'
        }
      })
      console.log('✓ Negocio actualizado exitosamente')
    } else {
      console.log('Creando negocio nuevo...')
      business = await prisma.business.create({
        data: {
          publicId: 'demo-business',
          name: 'Negocio de prueba',
          email: 'demo@nexa.com',
          phone: '+56912345678',
          address: 'Calle Principal 123, Santiago',
          hours: 'Lun - Vie: 9:00 - 18:00'
        }
      })
      console.log('✓ Negocio creado exitosamente')
    }

    console.log('\nDetalle del negocio:')
    console.log(JSON.stringify(business, null, 2))
  } catch (error) {
    console.error('✗ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
