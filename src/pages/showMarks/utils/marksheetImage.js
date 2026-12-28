import { apiPost } from '../../../api/api'
import { toPng, toJpeg, toSvg, toBlob } from "html-to-image";

const waitForImages = async (element) => {
  await document.fonts?.ready

  await Promise.all([...element.querySelectorAll('img')].map(async (image) => {
    if (!image.complete) {
      await new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true })
        image.addEventListener('error', resolve, { once: true })
      })
    }
    if (image.decode) await image.decode().catch(() => {})
  }))
}


const convertImagesToBase64 = async (element) => {

  const elements = [element, ...element.querySelectorAll('*')]

  const convertUrl = async (src) => {

    if (!src || src.startsWith('data:')) return src

    const response = await fetch(new URL(src, document.baseURI), {
      mode: 'cors',
      credentials: 'omit',
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${src}`)
    }

    const blob = await response.blob()

    if (!blob.type.startsWith('image/')) {
      throw new Error(`Invalid image MIME type: ${blob.type}`)
    }

    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
  }

  await Promise.all(elements.map(async (el) => {

    // Handle img src
    if (el.tagName === 'IMG') {

      const src = el.getAttribute('src')

      if (src && !src.startsWith('data:')) {
        try {
          el.src = await convertUrl(src)
        } catch (error) {
          console.warn('Skipping image:', src, error.message)
          el.removeAttribute('src')
        }
      }

    }

    // Handle CSS background-image
    const background = getComputedStyle(el).backgroundImage

    if (background && background !== 'none') {

      const matches = [...background.matchAll(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/g)]

      if (matches.length) {

        let newBackground = background

        for (const match of matches) {

          const src = match[1] || match[2] || match[3]?.trim()

          if (!src || src.startsWith('data:')) continue

          try {
            const base64 = await convertUrl(src)

            newBackground = newBackground.replace(
              match[0],
              `url("${base64}")`
            )

          } catch (error) {
            console.warn('Skipping background image:', src, error.message)

            newBackground = newBackground.replace(match[0], 'none')
          }

        }

        el.style.backgroundImage = newBackground

      }

    }

  }))

}

const loadMarksheetElement = async (html) => {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const studentResult = parsed.querySelector('.student-result')

  if (!studentResult) {
    throw new Error('Could not find the selected student marksheet.')
  }

  const styleNodes = [...parsed.querySelectorAll('head style')].map((style) => {
    const copiedStyle = document.createElement('style')
    copiedStyle.dataset.marksheetTemporaryStyle = 'true'
    copiedStyle.textContent = style.textContent
    document.head.appendChild(copiedStyle)
    return copiedStyle
  })

  const host = document.createElement('div')
  host.dataset.marksheetTemporaryHost = 'true'
  host.style.cssText = 'position:fixed;left:-100000px;top:0;background:white;z-index:-1'
  host.appendChild(document.importNode(studentResult, true))
  document.body.appendChild(host)

  await convertImagesToBase64(host)
  await waitForImages(host)
  return { element: host.firstElementChild, cleanup: () => {
    host.remove()
    styleNodes.forEach((style) => style.remove())
  } }
}



async function htmlToImage(element, format = "jpg", options = {}) {

    if (!element) {
        throw new Error("HTML element is required");
    }

    const config = {
        pixelRatio: 2,
        cacheBust: true,
        ...options
    };

    switch (format.toLowerCase()) {

        case "png":
            return await toPng(element, config);

        case "jpeg":
        case "jpg":
            return await toJpeg(element, {
                ...config,
                quality: options.quality ?? 0.95
            });

        case "svg":
            return await toSvg(element, config);

        case "blob":
            return await toBlob(element, config);

        default:
            throw new Error(`Unsupported image format: ${format}`);
    }
}


export const getMarksheetImage = async ({
  student,
  classId,
  designId,
}) => {
  const response = await apiPost('/api/bulk_download_results', {
    students_data: [student],
    class_id: classId,
    design_id: designId,
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Failed to generate marksheet.')
  }

  const { element, cleanup } = await loadMarksheetElement(data.html)
  try {
    const dataUrl = await htmlToImage(element, 'jpg', {
      pixelRatio: 1.5,
      cacheBust: false,
      quality: 0.92,
    })
    const response = await fetch(dataUrl)
    return await response.blob()
  } finally {
    cleanup()
  }
}
