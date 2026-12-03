import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import html from 'remark-html'
import { getDatabase, isMongoConfigured } from './mongodb'

const servicesDirectory = path.join(process.cwd(), 'src/data/services')

export function getSortedServicesData() {
  // Get file names under /posts
  const fileNames = fs.readdirSync(servicesDirectory)
  const allData = fileNames.map(fileName => {
    // Remove ".md" from file name to get id
    const id = fileName.replace(/\.md$/, '')

    // Read markdown file as string
    const fullPath = path.join(servicesDirectory, fileName)
    const fileContents = fs.readFileSync(fullPath, 'utf8')

    // Use gray-matter to parse the post metadata section
    const matterResult = matter(fileContents)

    // Combine the data with the id
    return {
      id,
      ...matterResult.data
    }
  })
  // Sort posts by date
  return allData.sort((a, b) => {
    if (a.id > b.id) {
      return 1
    } else {
      return -1
    }
  })
}

export async function getServicesData() {
  const fileServices = getSortedServicesData()

  if (!isMongoConfigured()) {
    return fileServices
  }

  const db = await getDatabase()
  const storedServices = await db.collection('services').find({}).toArray()
  const servicesById = new Map(fileServices.map(service => [service.id, service]))

  storedServices.forEach(document => {
    const id = String(document._id)
    if (document.deleted) {
      servicesById.delete(id)
      return
    }

    const service = { ...document, id }
    delete service._id
    delete service.deleted
    delete service.createdAt
    delete service.updatedAt
    servicesById.set(id, {
      ...servicesById.get(id),
      ...service,
      id,
      isManaged: true
    })
  })

  return Array.from(servicesById.values()).sort((a, b) => a.id.localeCompare(b.id))
}

export function getAllServicesIds() {
  const fileNames = fs.readdirSync(servicesDirectory)
  return fileNames.map(fileName => {
    return {
      params: {
        id: fileName.replace(/\.md$/, '')
      }
    }
  })
}

export async function getServiceData(id) {
  if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    return null
  }

  const services = await getServicesData()
  const service = services.find(item => item.id === id)
  if (!service) {
    return null
  }

  const fullPath = path.join(servicesDirectory, `${id}.md`)
  let contentHtml = ''
  if (!service.description && fs.existsSync(fullPath)) {
    const fileContents = fs.readFileSync(fullPath, 'utf8')
    const matterResult = matter(fileContents)
    const processedContent = await remark()
      .use(html)
      .process(matterResult.content)
    contentHtml = processedContent.toString()
  }

  return { ...service, id, contentHtml }
}
