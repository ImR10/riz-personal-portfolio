const glyphs = {
  R: [126,127,99,99,126,124,110,103,99],
  I: [63,63,12,12,12,12,12,63,63],
  Z: [127,127,7,14,28,56,112,127,127],
  W: [387,387,387,387,411,411,511,238,198],
  A: [62,127,99,99,127,127,99,99,99],
  N: [99,115,123,123,111,111,103,99,99],
  "'": [3,3,1,2,0,0,0,0,0],
  S: [62,127,96,126,63,3,3,127,62],
  P: [126,127,99,99,127,126,96,96,96],
  O: [62,127,99,99,99,99,99,127,62],
  T: [63,63,12,12,12,12,12,12,12],
  F: [127,127,96,96,126,126,96,96,96],
  L: [96,96,96,96,96,96,96,127,127],
  E: [127,127,96,96,126,126,96,127,127],
  C: [62,127,99,96,96,96,99,127,62],
  M: [99,119,127,107,99,99,99,99,99],
  ' ': Array(9).fill(0),
}

function bitmap(word) {
  const letters = Array.from(word, letter => {
    const rows = glyphs[letter]
    const width = letter === ' ' ? 3 : Math.max(...rows).toString(2).length
    return rows.map(row => row.toString(2).padStart(width, '0'))
  })
  return glyphs.R.map((_, row) => letters.map(letter => letter[row]).join('0'))
}

export function pixelPath(word) {
  return bitmap(word).map((row, y) =>
    Array.from(row, (pixel, x) => pixel === '1' ? `M${x} ${y}h1v1h-1z` : '').join('')
  ).join('')
}

export function blockText(word) {
  return bitmap(word).map(row => row.replaceAll('1', '█').replaceAll('0', ' ')).join('\n')
}
