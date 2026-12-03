import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import html from 'remark-html'
import { getDatabase, isMongoConfigured } from './mongodb'

const projectsDirectory = path.join(process.cwd(), 'src/data/projects')

export function getSortedProjectsData() {
  // Get file names under /posts
  const fileNames = fs.readdirSync(projectsDirectory)
  const allData = fileNames.map(fileName => {
    // Remove ".md" from file name to get id
    const id = fileName.replace(/\.md$/, '')

    // Read markdown file as string
    const fullPath = path.join(projectsDirectory, fileName)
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

export async function getProjectsData() {
  const fileProjects = getSortedProjectsData()

  if (!isMongoConfigured()) {
    return fileProjects
  }

  const db = await getDatabase()
  const storedProjects = await db.collection('projects').find({}).toArray()
  const projectsById = new Map(fileProjects.map(project => [project.id, project]))

  storedProjects.forEach(document => {
    const id = String(document._id)
    if (document.deleted) {
      projectsById.delete(id)
      return
    }

    const project = { ...document, id }
    delete project._id
    delete project.deleted
    delete project.createdAt
    delete project.updatedAt
    if (Array.isArray(project.images) && project.images.length) {
      project.image = project.images[0].url
      project.imagePublicId = project.images[0].publicId || ''
    }
    projectsById.set(id, { ...projectsById.get(id), ...project, id, isManaged: true })
  })

  return Array.from(projectsById.values()).sort((a, b) => a.id.localeCompare(b.id))
}

export async function getProjectDataWithOverrides(id, projects = null) {
  const allProjects = projects || await getProjectsData()
  const project = allProjects.find(item => item.id === id)

  if (!project) {
    return null
  }

  const markdownPath = path.join(projectsDirectory, `${id}.md`)
  const markdownData = fs.existsSync(markdownPath)
    ? await getProjectData(id)
    : { contentHtml: '' }

  if (project.isManaged) {
    const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character])
    const contentHtml = markdownData.contentHtml && markdownData.image
      ? markdownData.contentHtml.replaceAll(markdownData.image, escapeHtml(project.image))
      : `<figure><img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}"></figure>`

    return {
      ...markdownData,
      ...project,
      contentHtml,
      slider: project.slider || markdownData.slider
    }
  }

  return { ...markdownData, ...project, contentHtml: markdownData.contentHtml }
}

export function getFeaturedProjectsData(ids) {
  
  // Get file names under /posts
  const fileNames = fs.readdirSync(projectsDirectory)
  const allData = []
  fileNames.map(fileName => {
    // Remove ".md" from file name to get id
    const id = fileName.replace(/\.md$/, '')

    // Read markdown file as string
    const fullPath = path.join(projectsDirectory, fileName)
    const fileContents = fs.readFileSync(fullPath, 'utf8')

    // Use gray-matter to parse the post metadata section
    const matterResult = matter(fileContents)

    if ( ids.includes(id) ) {
      // Combine the data with the id
      allData.push({
        id,
        ...matterResult.data
      });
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

export function getRelatedProjects(current_id) {
  // Get file names under /posts
  const fileNames = fs.readdirSync(projectsDirectory)
  const allData = [];

  fileNames.map(fileName => {
    // Remove ".md" from file name to get id
    const id = fileName.replace(/\.md$/, '')

    // Read markdown file as string
    const fullPath = path.join(projectsDirectory, fileName)
    const fileContents = fs.readFileSync(fullPath, 'utf8')

    // Use gray-matter to parse the post metadata section
    const matterResult = matter(fileContents)

    // Exclude current id from result

    if ( id != current_id ) {
      // Combine the data with the id
      allData.push({
        id,
        ...matterResult.data
      });
    }
  })

  // Sort posts by date
  return allData.sort((a, b) => {
    if (a.category > b.category) {
      return 1
    } else {
      return -1
    }
  })
}

export function getAllProjectsIds() {
  const fileNames = fs.readdirSync(projectsDirectory)
  return fileNames.map(fileName => {
    return {
      params: {
        id: fileName.replace(/\.md$/, '')
      }
    }
  })
}

export async function getProjectData(id) {
  const fullPath = path.join(projectsDirectory, `${id}.md`)
  const fileContents = fs.readFileSync(fullPath, 'utf8')

  // Use gray-matter to parse the post metadata section
  const matterResult = matter(fileContents)

  // Use remark to convert markdown into HTML string
  const processedContent = await remark()
    .use(html)
    .process(matterResult.content)
  const contentHtml = processedContent.toString()

  // Combine the data with the id and contentHtml
  return {
    id,
    contentHtml,
    ...matterResult.data
  }
}