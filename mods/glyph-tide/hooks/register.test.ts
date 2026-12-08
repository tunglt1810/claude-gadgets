import { type Engine, expect, type mock, test } from 'claude-code/testing'

type On = Parameters<typeof mock.store>[0]

const BACKDROP = { scene: 'glyph-tide', plugin: 'glyph-tide', glass: { blur: 16, opacity: 0.6 } }

// The engine's answers beneath the plugin: what the theme calls and a session start got.
function engine(on: On, rows: unknown[] = []) {
  const calls: string[] = []
  const sets: unknown[] = []
  const invalidated: unknown[] = []
  on('session.start', (_$, e) => ({ cwd: e.cwd }))
  on('session.messages', () => ({ value: rows }) as never)
  on('theme.set', (_$, e) => {
    calls.push('set')
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('theme.clear', () => {
    calls.push('clear')
    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('prompt.submit', (_$, e) => ({ text: e.text }))
  on('session.state', (_$, e) => ({ status: e.status }))
  on('ui.invalidate', (_$, e) => {
    invalidated.push(e)
    return { value: undefined } as never
  })
  return { calls, sets, invalidated }
}

async function start($: Engine): Promise<void> {
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
}

async function busy($: Engine): Promise<void> {
  await $.session.state({ status: 'busy' })
}

async function backdropSvg($: Engine, surface: 'desktop' | 'mobile', props: object = BACKDROP) {
  const ui = await $.ui.mount({
    plugin: 'glyph-tide',
    surface,
    component: 'Backdrop',
    props,
  } as never)
  const svg = await ui.find({ type: 'Svg' })
  await ui.unmount()
  return svg
}

test('the session starts with the glyph backdrop behind a thin glass', async ($, on) => {
  const { sets } = engine(on)
  await start($)
  // The default glass (0.6, 16) leaves the waves too faint to see.
  expect(sets).toEqual([{ backdrop: { scene: 'glyph-tide', glass: { opacity: 0.35, blur: 8 } } }])
})

test('the backdrop draws the scene on desktop and mobile', async ($, on) => {
  engine(on)
  await start($)
  await busy($)
  for (const surface of ['desktop', 'mobile'] as const) {
    const svg = await backdropSvg($, surface)
    expect(String(svg?.props.source)).toContain('xMidYMid slice')
    // An Svg without it is drawn as an image, and its waves do not move.
    expect(svg?.props.isInteractive).toBe(true)
  }
})

test("another plugin's backdrop is left alone", async ($, on) => {
  engine(on)
  await start($)
  const svg = await backdropSvg($, 'desktop', { ...BACKDROP, scene: 'lagoon', plugin: 'other' })
  expect(svg).toBeUndefined()
})

test('the backdrop stays after a prompt by default', async ($, on) => {
  const { calls } = engine(on)
  await start($)
  await $.prompt.submit({ text: 'hi' } as never)
  expect(calls).toEqual(['set'])
})

test(
  'the backdrop goes after the first prompt when the option is on',
  { options: { hideAfterPrompt: true } },
  async ($, on) => {
    const { calls } = engine(on)
    await start($)
    await $.prompt.submit({ text: 'hi' } as never)
    await $.prompt.submit({ text: 'again' } as never)
    expect(calls).toEqual(['set', 'clear'])
  },
)

test(
  'a resumed session with messages gets no backdrop when the option is on',
  { options: { hideAfterPrompt: true } },
  async ($, on) => {
    const { calls } = engine(on, [{ type: 'user' }])
    await start($)
    expect(calls).toEqual([])
  },
)

test('motion off draws a still scene', { options: { motion: false } }, async ($, on) => {
  engine(on)
  await start($)
  const svg = await backdropSvg($, 'desktop')
  expect(String(svg?.props.source)).not.toContain('@keyframes')
})

const meanDuration = (svg: string) => {
  const ds = [...svg.matchAll(/<path class="w"[^>]*animation-duration:([\d.]+)s/g)].map((m) =>
    Number(m[1]),
  )
  return ds.reduce((a, b) => a + b, 0) / ds.length
}

test('waves per minute is 20 by default', async ($, on) => {
  engine(on)
  await start($)
  await busy($)
  const mean = meanDuration(String((await backdropSvg($, 'desktop'))?.props.source))
  expect(Math.abs(mean - 18) / 18).toBeLessThan(0.2)
})

test(
  'waves per minute sets the pace of the waves',
  { options: { wavesPerMinute: 40 } },
  async ($, on) => {
    engine(on)
    await start($)
    await busy($)
    const mean = meanDuration(String((await backdropSvg($, 'desktop'))?.props.source))
    expect(Math.abs(mean - 9) / 9).toBeLessThan(0.2)
  },
)

test('the waves stand still while the session is idle or waits on the person', async ($, on) => {
  engine(on)
  await start($)
  const idle = await backdropSvg($, 'desktop')
  expect(String(idle?.props.source)).not.toContain('@keyframes')
  // A desktop keeps the mode of its first drawing: a still scene drawn as an image never moves later.
  expect(idle?.props.isInteractive).toBe(true)
  await busy($)
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  const waiting = await backdropSvg($, 'desktop')
  expect(String(waiting?.props.source)).not.toContain('@keyframes')
})

test('the waves move while Claude works', async ($, on) => {
  const { invalidated } = engine(on)
  await start($)
  await busy($)
  expect(String((await backdropSvg($, 'desktop'))?.props.source)).toContain('@keyframes')
  expect(invalidated.length).toBe(1)
})
