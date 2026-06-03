const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  try {
    const business = await prisma.business.findUnique({
      where: { publicId: 'demo-business' }
    })
    console.log(JSON.stringify(business, null, 2))
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
