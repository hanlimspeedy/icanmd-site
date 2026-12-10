'use strict'

;(() => {
  const photos = {
    house: { name: '온실 풍경', ratio: 16 / 9 },
    flower: { name: '홑튤립', ratio: 2 / 3 },
    bud: { name: '봉오리', ratio: 1 },
  }
  const presets = {
    pair: [['house', 'flower'], ['bud']],
    line: [['house', 'bud', 'flower']],
    stack: [['house'], ['flower'], ['bud']],
  }
  const desk = document.querySelector('.layout-desk')
  const board = desk.querySelector('#photo-board')
  const placement = desk.querySelector('.placement')
  const status = desk.querySelector('.live-status')
  const presetsBar = desk.querySelector('.layout-presets')
  const presetButtons = [...presetsBar.querySelectorAll('button')]
  const sideButtons = [...placement.querySelectorAll('[data-place]')]
  const map = desk.querySelector('.layout-map')
  const mapPaper = map.querySelector('.map-paper')
  const mapLabel = map.querySelector('figcaption')
  let rows = presets.line.map(row => [...row])
  let selected = null
  let reference = null
  let gesture = null
  let ghost = null

  function tile(key) {
    return board.querySelector('[data-photo="' + key + '"]')
  }
  function showGuide(target, side) {
    const previous = board.querySelector('[data-side]')
    if (previous === target && target && target.dataset.side === side) return
    if (!previous && !target) return
    if (previous) delete previous.dataset.side
    if (target) target.dataset.side = side
    const moving = gesture?.key || selected
    if (target && moving) drawMap(arranged(moving, target.dataset.photo, side), moving, side)
    else drawMap(rows)
  }
  function drawMap(layout, moving, side) {
    const sheet = document.createDocumentFragment()
    for (const group of layout) {
      const line = document.createElement('div')
      line.className = 'map-row'
      const sum = group.reduce((total, key) => total + photos[key].ratio, 0)
      line.style.setProperty('--ratio', sum)
      line.style.gridTemplateColumns = group.map(key => photos[key].ratio + 'fr').join(' ')
      for (const key of group) {
        const pane = document.createElement('i')
        pane.dataset.mapPhoto = key
        pane.style.aspectRatio = String(photos[key].ratio)
        if (key === moving) pane.dataset.arrival = side
        line.append(pane)
      }
      sheet.append(line)
    }
    mapPaper.replaceChildren(sheet)
    mapLabel.textContent = moving ? '놓았을 때의 배치' : '현재 배치'
  }
  function showSelection() {
    placement.hidden = !selected
    board.querySelectorAll('[data-photo]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.photo === selected))
      button.classList.toggle('reference', button.dataset.photo === reference)
    })
    if (!selected) return
    desk.querySelector('[data-selected]').textContent = reference
      ? photos[selected].name + ' 사진을 ' + photos[reference].name + ' 옆에 놓습니다.'
      : photos[selected].name + ' 선택 · 기준이 될 사진을 누르세요.'
    sideButtons.forEach(button => {
      button.disabled = button.dataset.place === 'separate'
        ? rows.at(-1).length === 1 && rows.at(-1)[0] === selected
        : !reference
    })
  }
  function select(key) {
    if (!selected) selected = key
    else if (selected === key) { selected = null; reference = null }
    else reference = key
    showSelection()
  }
  function describe() {
    return rows.map((row, i) => (i + 1) + '번째 줄: ' + row.map(key => photos[key].name).join(', ')).join(' / ')
  }
  function render(focusKey) {
    const fragment = document.createDocumentFragment()
    for (const group of rows) {
      const row = document.createElement('div')
      row.className = 'photo-line'
      // 각 줄은 사진의 원래 비율에 따라 폭을 나누고, 긴 줄은 본문 폭 안으로 줄인다.
      const sum = group.reduce((value, key) => value + photos[key].ratio, 0)
      row.style.setProperty('--row-ratio', sum)
      row.style.setProperty('--gaps', ((group.length - 1) * 6) + 'px')
      row.style.gridTemplateColumns = group.map(key => photos[key].ratio + 'fr').join(' ')
      if (group.length === 1) row.classList.add('single')
      for (const key of group) {
        const { name, ratio } = photos[key]
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.photo = key
        button.setAttribute('aria-label', name + ' 사진')
        const img = new Image()
        img.src = 'assets/' + key + '.webp'
        img.alt = name
        img.draggable = false
        img.style.aspectRatio = String(ratio)
        const caption = document.createElement('span')
        caption.className = 'photo-caption'
        caption.textContent = name
        button.append(img, caption)
        row.append(button)
      }
      fragment.append(row)
    }
    board.replaceChildren(fragment)
    drawMap(rows)
    for (const button of presetButtons) {
      const shape = presets[button.dataset.layout].map(row => row.length).join(',')
      button.setAttribute('aria-pressed', String(shape === rows.map(row => row.length).join(',')))
    }
    selected = null
    reference = null
    showSelection()
    if (focusKey) tile(focusKey).focus({preventScroll:true})
  }
  // 손을 떼기 전의 배치도와 실제 놓기의 결과를 같은 계산으로 만든다.
  function arranged(key, target, side) {
    const next = rows.map(row => row.filter(item => item !== key)).filter(row => row.length)
    if (side === 'separate') next.push([key])
    else {
      const row = next.find(group => group.includes(target))
      row.splice(row.indexOf(target) + (side === 'right' ? 1 : 0), 0, key)
    }
    return next
  }
  function place(key, target, side, returnFocus = false) {
    if (key === target || (!target && side !== 'separate')) return
    rows = arranged(key, target, side)
    render(returnFocus ? key : null)
    status.textContent = describe()
  }
  presetButtons.forEach(button => button.addEventListener('click', () => {
    rows = presets[button.dataset.layout].map(row => [...row])
    render()
    status.textContent = describe()
  }))
  sideButtons.forEach(button => {
    button.addEventListener('click', () => place(selected, reference, button.dataset.place, true))
    button.addEventListener('focus', () => {
      if (reference && button.dataset.place !== 'separate') showGuide(tile(reference), button.dataset.place)
    })
    button.addEventListener('blur', () => showGuide(null))
  })
  function cancelSelection() {
    const key = selected
    selected = null
    reference = null
    showGuide(null)
    showSelection()
    if (key) tile(key).focus({preventScroll:true})
  }
  placement.querySelector('[data-cancel]').addEventListener('click', cancelSelection)
  board.addEventListener('click', event => {
    const item = event.target.closest('[data-photo]')
    if (item && !board.hasAttribute('data-suppress-click')) select(item.dataset.photo)
  })
  function hit(event) {
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-photo]')
    if (!button || !board.contains(button) || button.dataset.photo === gesture.key) return null
    const b = button.getBoundingClientRect()
    return {button, side: event.clientX < b.left + b.width / 2 ? 'left' : 'right'}
  }
  function finishGesture() {
    if (!gesture) return
    if (gesture.active) {
      // 드롭 직후 발생하는 같은 포인터의 클릭은 새 선택이 아니다.
      board.dataset.suppressClick = ''
      setTimeout(() => delete board.dataset.suppressClick, 0)
    }
    const current = gesture
    gesture = null
    if (board.hasPointerCapture(current.id)) board.releasePointerCapture(current.id)
    ghost?.remove()
    ghost = null
    showGuide(null)
    board.classList.remove('dragging')
    board.querySelector('.moving')?.classList.remove('moving')
  }
  board.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-photo]')
    if (!button || gesture || !event.isPrimary || event.button !== 0) return
    gesture = {id:event.pointerId, key:button.dataset.photo, x:event.clientX, y:event.clientY, active:false}
  })
  window.addEventListener('pointermove', event => {
    if (!gesture || event.pointerId !== gesture.id) return
    if (!gesture.active) {
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return
      gesture.active = true
      board.setPointerCapture(gesture.id)
      selected = null
      reference = null
      showSelection()
      board.classList.add('dragging')
      const source = tile(gesture.key)
      source.classList.add('moving')
      ghost = source.querySelector('img').cloneNode()
      ghost.className = 'drag-ghost'
      ghost.alt = ''
      document.body.append(ghost)
    }
    ghost.style.left = event.clientX + 'px'
    ghost.style.top = event.clientY + 'px'
    const spot = hit(event)
    showGuide(spot?.button, spot?.side)
  })
  window.addEventListener('pointerup', event => {
    if (!gesture || event.pointerId !== gesture.id) return
    const key = gesture.key
    const spot = gesture.active && hit(event)
    finishGesture()
    if (spot) place(key, spot.button.dataset.photo, spot.side)
  })
  window.addEventListener('pointercancel', event => { if (gesture?.id === event.pointerId) finishGesture() })
  board.addEventListener('lostpointercapture', event => { if (event.target === board && gesture?.id === event.pointerId) finishGesture() })
  window.addEventListener('blur', finishGesture)
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    if (gesture) finishGesture()
    else if (selected && !document.querySelector('dialog[open]')) cancelSelection()
  })
  const guideExample = desk.querySelector('[data-placement-demo]')
  guideExample.hidden = false
  guideExample.addEventListener('click', () => {
    rows = presets.pair.map(row => [...row])
    render()
    selected = 'bud'
    reference = 'house'
    showSelection()
    const right = placement.querySelector('[data-place=right]')
    right.focus({preventScroll:true})
    showGuide(tile(reference), 'right')
    status.textContent = '파란 선이 표시된 쪽으로 사진이 옮겨집니다.'
  })
  render()
  map.hidden = false
  presetsBar.hidden = false
  desk.querySelector('.desk-controls').hidden = false
})()
