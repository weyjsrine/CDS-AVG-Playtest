const clues = [
  ['clue_01_same_death', '相同的死亡'],
  ['clue_02_medal_story', '勋章的故事'],
  ['clue_03_painting', '墙上的画作'],
  ['clue_04_painting_origin', '画作的来历'],
  ['clue_05_remy_life', '雷米的生活'],
  ['clue_06_factory', '七厂的传闻']
]

export function investigationReport(vars) {
  const cells = clues.map(([key, name], index) => {
    const discovered = vars[key] === true
    return {number: String(index + 1).padStart(2, '0'), name: discovered ? name : '？？？', discovered}
  })
  return {cells, count: cells.filter(cell => cell.discovered).length}
}

export function drawInvestigationReport(panel, vars) {
  const {cells, count} = investigationReport(vars)
  panel.querySelector('#clueCount').textContent = `已发现 ${count} / ${cells.length}`
  panel.querySelector('#clueGrid').replaceChildren(...cells.map(cell => {
    const row = document.createElement('li')
    const number = document.createElement('span')
    number.className = 'clue-number'
    number.textContent = cell.number
    row.classList.toggle('discovered', cell.discovered)
    row.append(number, cell.name)
    return row
  }))
}
