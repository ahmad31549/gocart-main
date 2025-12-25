import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function POST(request) {
  try {
    const data = await request.formData()
    const file = data.get('image')

    if (!file) {
      return NextResponse.json({ error: "No image uploaded" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const filename = Date.now() + '-' + file.name.replaceAll(' ', '_')
    // Ensure public/uploads exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    try {
        await writeFile(path.join(uploadDir, filename), buffer)
    } catch (e) {
        // Create dir if missing (mkdir -p equivalent logic usually needed but let's hope it exists or basic writeFile works if dir exists)
        // simpler to just write to path
        const fs = require('fs')
        if (!fs.existsSync(uploadDir)){
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        await writeFile(path.join(uploadDir, filename), buffer)
    }
    
    return NextResponse.json({ success: true, imageUrl: `/uploads/${filename}` })
  } catch (error) {
    console.error('Upload Error:', error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
