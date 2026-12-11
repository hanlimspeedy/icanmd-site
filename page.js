'use strict'

document.documentElement.classList.add('js')
const smallScreen = window.matchMedia('(max-width: 899px)')
const menu = document.querySelector('.menu-toggle')
const navigation = document.querySelector('#navigation')
function closeMenu() {
  navigation.classList.remove('open')
  menu.setAttribute('aria-expanded', 'false')
}
menu.addEventListener('click', () => {
  const open = navigation.classList.toggle('open')
  menu.setAttribute('aria-expanded', String(open))
})
navigation.addEventListener('click', closeMenu)
document.addEventListener('click', (event) => {
  if (!event.target.closest('.masthead')) closeMenu()
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu()
    menu.focus()
  }
})
for (const topLink of document.querySelectorAll('a[href="#top"]')) {
  topLink.addEventListener('click', (event) => {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  })
}

const platforms = [
  { key: 'windows', name: 'Windows x64', filename: 'Windows용 다운로드' },
  { key: 'mac', name: 'Apple Silicon Mac', filename: 'Mac용 다운로드' },
]
const links = []
for (const platform of platforms) {
  const value = window.icanMDDownloads?.[platform.key]
  if (!value) continue
  let url
  try {
    url = new URL(value, location.href)
  } catch {
    continue
  }
  if (!['https:', 'http:'].includes(url.protocol)) continue
  const link = document.createElement('a')
  link.className = 'platform-link'
  link.href = url.href
  link.textContent = platform.filename
  link.setAttribute(
    'aria-label',
    platform.filename + ' (' + platform.name + ')',
  )
  links.push(link)
}
if (links.length)
  document.querySelector('#install-options').replaceChildren(...links)
function syncLayout() {
  closeMenu()
  menu.hidden = !smallScreen.matches
  document.querySelector('[data-download-label]').textContent =
    smallScreen.matches
      ? '컴퓨터용 설치 안내'
      : links.length
        ? '다운로드'
        : '다운로드 안내'
}
smallScreen.addEventListener('change', syncLayout)
syncLayout()

const captureBase = document.documentElement.dataset.captureBase || 'assets/'
const tableScenes = [
  ['table-before', '수정 전 문서의 표입니다.'],
  ['table-after', '표 맨 아래에 새 줄을 하나 추가했습니다.'],
  ['date-after', '다른 내용은 그대로 두고 필요한 칸 하나만 고쳤습니다.'],
]
const tableDemo = document.querySelector('[data-demo="table"]')
const tableButtons = [...tableDemo.querySelectorAll('.switch button')]
const tableGuide = tableDemo.querySelector('.guide-outline')
const guideToggle = tableDemo.querySelector('[data-table-guide]')
const guideLabel = guideToggle.querySelector('span')
function setGuideShown(shown) {
  guideToggle.setAttribute('aria-pressed', String(shown))
  if (guideLabel) guideLabel.textContent = shown ? '안내선 숨기기' : '안내선 표시'
}
function showTable(index) {
  const [file, description] = tableScenes[index]
  tableDemo.dataset.scene = file
  tableDemo.querySelector('source').srcset = captureBase + file + '-mobile.webp'
  const image = tableDemo.querySelector('img')
  image.src = captureBase + file + '.webp'
  image.alt = description
  tableGuide.dataset.edge = index === 1 ? 'bottom' : 'right'
  guideToggle.hidden = index === 0
  const pressed = guideToggle.getAttribute('aria-pressed') === 'true'
  tableGuide.hidden = index === 0 || !pressed
  setGuideShown(pressed)
  tableDemo.querySelector('figcaption').textContent = description
  tableButtons.forEach((other, i) => other.setAttribute('aria-pressed', String(index === i)))
}
tableButtons.forEach((button, index) => button.addEventListener('click', () => showTable(index)))
guideToggle.addEventListener('click', () => {
  const nextShown = tableGuide.hidden
  tableGuide.hidden = !nextShown
  setGuideShown(nextShown)
})
tableDemo.querySelector('.switch').hidden = false
showTable(1)
const dateLink = document.querySelector('[data-date]')
dateLink.hidden = false
dateLink.addEventListener('click', () => {
  setGuideShown(true)
  showTable(2)
  tableButtons[2].focus({preventScroll:true})
  tableDemo.scrollIntoView({block:'center'})
})

const slideStrip = document.querySelector('.slide-strip')
const slideButtons = [...slideStrip.querySelectorAll('button')]
const slideImage = document.querySelector('[data-slide-image]')
const slideDescriptions = ['튤립 관찰 노트의 제목과 첫 문단', '세 가지 관찰 부위와 다음 관찰일을 담은 표', '나란히 놓인 관찰 사진 두 장']
const outputs = document.querySelector('#outputs')
const traceControls = outputs.querySelector('.trace-controls')
const traceButtons = [...traceControls.querySelectorAll('button')]
const traceMessages = {
  clean: '내보낸 PDF와 PowerPoint 슬라이드를 나란히 비교할 수 있습니다.',
  date: '문서에서 고친 날짜(Apr 15)가 PDF와 슬라이드 표에 똑같이 반영됐습니다.',
  photo: '문서에서 맞춘 사진 배치가 PDF와 슬라이드에도 그대로 들어갑니다.',
}
function showOutput(trace, slide) {
  outputs.dataset.trace = trace
  slideImage.src = captureBase + 'export-slide-' + slide + '.webp'
  slideImage.alt = 'PowerPoint ' + slide + '번째 슬라이드, ' + slideDescriptions[slide - 1]
  slideButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.slide) === slide)))
  traceButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.trace === trace)))
  outputs.querySelectorAll('.guide-outline').forEach(mark => { mark.hidden = trace === 'clean' })
  outputs.querySelectorAll('.date-detail').forEach(detail => { detail.hidden = trace !== 'date' })
  outputs.querySelector('.trace-caption').textContent = traceMessages[trace]
}
function traceOutput(trace) {
  const currentSlide = slideStrip.querySelector('[aria-pressed="true"]')
  const slide = trace === 'date' ? 2 : trace === 'photo' ? 3 : Number(currentSlide.dataset.slide)
  showOutput(trace, slide)
}
slideButtons.forEach(button => button.addEventListener('click', () => showOutput('clean', Number(button.dataset.slide))))
traceButtons.forEach(button => button.addEventListener('click', () => traceOutput(button.dataset.trace)))
const traceDate = document.querySelector('[data-trace-date]')
traceDate.hidden = false
traceDate.addEventListener('click', () => {
  traceOutput('date')
  traceButtons.find(button => button.dataset.trace === 'date').focus({preventScroll:true})
})
traceControls.hidden = false
slideStrip.hidden = false

const hero = document.querySelector('.hero-figure')
const readingScenes = [
  { file: 'read-visit', description: '#이나 ** 같은 기호에 방해받지 않고, 정리된 MD 문서를 한눈에 읽습니다.', alt: 'Spring Greenhouse Walk. 인용구, 온실 통로 사진, 관람 구역 목록과 체크리스트가 담긴 Visitor Guide.md 편집 화면입니다.' },
  { file: 'read-note', description: '표와 이미지가 담긴 다른 MD 파일도 사이드바에서 바로 바꿔 읽습니다.', alt: 'Tulip Field Notes. 관찰 상태 표와 봉오리·홑튤립 비교 사진이 나란히 놓인 Field Notes.md 편집 화면입니다.' },
]
const heroButtons = [...document.querySelectorAll('.hero-switch button')]
function showDocument(index) {
  const scene = readingScenes[index]
  const full = captureBase + scene.file + '.webp'
  hero.querySelector('source').srcset = captureBase + scene.file + '-mobile.webp'
  const capture = hero.querySelector('img')
  capture.src = full
  capture.alt = scene.alt
  for (const link of hero.querySelectorAll('[data-open-paper], [data-expand]')) link.href = full
  hero.querySelector('.hero-caption').textContent = scene.description
  heroButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
}
heroButtons.forEach((button, index) => button.addEventListener('click', () => showDocument(index)))
document.querySelector('.hero-switch').hidden = false
// 번갈아 읽을 두 번째 장면을 미리 받아 두어 파일을 눌렀을 때 바로 표시한다.
const nextCapture = new Image()
nextCapture.src = captureBase + 'read-note' + (matchMedia('(max-width:699px)').matches ? '-mobile' : '') + '.webp'

const film = document.querySelector('#film')
const video = film.querySelector('video')
const filmScenes = {
  read: ['사이드바에서 문서 전환', '열어 둔 파일 목록에서 다른 문서를 누르면 읽던 화면 그대로 넘어갑니다.', 'read-visit.webp'],
  arrange: ['사진 끌어다 놓기', '사진을 다른 사진 가장자리로 끌어다 놓으면 줄 높이에 맞춰 나란히 배치됩니다.', 'film-poster.webp'],
}
let filmTrigger
for (const link of document.querySelectorAll('[data-film]')) {
  link.addEventListener('click', event => {
    if (typeof film.showModal !== 'function') return
    event.preventDefault()
    filmTrigger = link
    const [title, description, poster] = filmScenes[link.dataset.film]
    film.querySelector('#film-title').textContent = title
    film.querySelector('[data-film-description]').textContent = description
    video.poster = captureBase + poster
    video.src = link.href
    film.showModal()
    video.play().catch(() => {})
  })
}
film.querySelector('[data-close]').addEventListener('click', () => film.close())
film.addEventListener('close', () => {
  video.pause()
  video.currentTime = 0
  filmTrigger.focus()
})

const viewer = document.querySelector('#viewer')
const viewerTitle = viewer.querySelector('#viewer-title')
const expand = document.querySelector('[data-expand]')
const slideEvidence = outputs.querySelector('.slide-evidence')
const scrollArea = viewer.querySelector('.viewer-scroll')
const scale = viewer.querySelector('[data-scale]')
function setActualSize(actual) {
  scrollArea.classList.toggle('full-size', actual)
  scale.setAttribute('aria-pressed', String(actual))
  scale.textContent = actual ? '화면에 맞춤' : '원본 크기'
  scrollArea.scrollTo(0, 0)
}
let viewerTrigger = expand
function openViewer(event) {
  if (typeof viewer.showModal !== 'function') return
  event.preventDefault()
  viewerTrigger = event.currentTarget
  viewerTitle.textContent = viewerTrigger.dataset.viewerTitle || '전체 편집 화면'
  const viewerImage = viewer.querySelector('img')
  viewerImage.alt = viewerTrigger.dataset.viewerAlt || hero.querySelector('img').alt
  viewerImage.src = viewerTrigger.href
  setActualSize(false)
  viewer.showModal()
}
expand.addEventListener('click', openViewer)
hero.querySelector('[data-open-paper]').addEventListener('click', openViewer)
if (slideEvidence) slideEvidence.addEventListener('click', openViewer)
scale.addEventListener('click', () =>
  setActualSize(!scrollArea.classList.contains('full-size')),
)
viewer
  .querySelector('[data-close]')
  .addEventListener('click', () => viewer.close())
viewer.addEventListener('close', () => viewerTrigger.focus())
viewer.addEventListener('click', (event) => {
  if (event.target !== viewer) return
  const box = viewer.getBoundingClientRect()
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    viewer.close()
})
