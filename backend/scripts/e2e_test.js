import fs from 'fs'
import path from 'path'

const BASE = process.env.BASE || 'http://localhost:4001'
const AUTH = 'Bearer local-demo-token'

async function main(){
  console.log('E2E test base', BASE)
  // create product
  const createResp = await fetch(`${BASE}/api/products`, {
    method: 'POST',
    headers: { 'Authorization': AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'E2E Test Product', price: 9.99, inventory: 5 })
  })
  const createText = await createResp.text()
  console.log('create status', createResp.status)
  console.log(createText)
  let created
  try { created = JSON.parse(createText) } catch(e) { throw new Error('create returned non-json') }
  if (!created.id) throw new Error('create failed')
  const id = created.id

  // write small image
  const imgPath = path.join(process.cwd(),'test-upload.jpg')
  const imgData = Buffer.from([0xFF,0xD8,0xFF,0xD9]) // minimal JPEG
  fs.writeFileSync(imgPath, imgData)

  // upload image
  const form = new FormData()
  // Read file into a Buffer and append as a Blob to ensure multipart is well-formed
  const buf = fs.readFileSync(imgPath)
  form.append('image', new Blob([buf]), 'test-upload.jpg')
  const upload = await fetch(`${BASE}/api/products/${id}/image`, { method: 'POST', headers: { 'Authorization': AUTH }, body: form })
  const uploadJson = await upload.json()
  console.log('upload status', upload.status, uploadJson)

  // get barcode
  const barcodeRes = await fetch(`${BASE}/api/products/${id}/barcode`, { headers: { 'Authorization': AUTH } })
  console.log('barcode status', barcodeRes.status)
  if (barcodeRes.status === 200){
    const buf = await barcodeRes.arrayBuffer()
    fs.writeFileSync(path.join(process.cwd(),'barcode.png'), Buffer.from(buf))
    console.log('wrote barcode.png')
  } else {
    const txt = await barcodeRes.text()
    console.log('barcode body', txt)
  }

  // sell
  const sell = await fetch(`${BASE}/api/products/${id}/sell`, { method: 'POST', headers: { 'Authorization': AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ quantity: 1 }) })
  console.log('sell status', sell.status, await sell.json())
}

main().catch(e=>{ console.error(e); process.exit(1) })
