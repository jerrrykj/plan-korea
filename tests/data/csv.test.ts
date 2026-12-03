import { describe, expect, it } from 'vitest'
import { csvToRecords, parseCsv, toCsvLine } from '../../src/data/csv'

describe('parseCsv', () => {
  it('splits simple rows', () => {
    expect(parseCsv('a,b\n1,2\n')).toEqual([['a', 'b'], ['1', '2']])
  })

  it('handles quoted commas, escaped quotes and CRLF', () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\r\n')).toEqual([['a', 'b'], ['x, y', 'say "hi"']])
  })

  it('drops a BOM and blank lines', () => {
    expect(parseCsv('\uFEFFa\n\n1\n,\n')).toEqual([['a'], ['1']])
  })
})

describe('csvToRecords', () => {
  it('keys cells by header and fills missing cells with ""', () => {
    const { records } = csvToRecords('id,name,area\nSC-001, Cafe \n')
    expect(records).toEqual([{ id: 'SC-001', name: 'Cafe', area: '' }])
  })
})

describe('toCsvLine', () => {
  it('quotes cells with commas or quotes and reads back the same', () => {
    const cells = ['a', '4F, 265 Donggyo-ro', 'say "hi"', '']
    expect(toCsvLine(cells)).toBe('a,"4F, 265 Donggyo-ro","say ""hi""",')
    expect(parseCsv(toCsvLine(cells))[0]).toEqual(cells)
  })
})
