import { expect, test } from 'claude-code/testing'

const ROW = {
  plugin: 'hide-tool-rows',
  surface: 'terminal',
  component: 'ToolUse',
  requestId: 'toolu_1',
} as const

const DONE = {
  tool_use_id: 'toolu_1',
  tool: 'Bash',
  input: { command: 'ls' },
  isRunning: false,
  isErrored: false,
  isInterrupted: false,
  isExpanded: false,
  output: { stdout: 'a.txt', stderr: '', interrupted: false },
}

// 엔진이 그리는 원래 줄 대신 'engine' 글자를 그리는 자리표시
function standInForEngine(on: any) {
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
}

test('끝난 실행 줄은 기본으로 숨긴다', async ($, on) => {
  standInForEngine(on)
  const ui = await $.ui.mount({ ...ROW, props: DONE })

  expect(await ui.find({ type: 'Text', text: /engine/ })).toBeUndefined()
  // 빈 Box를 화면이 받아들였는지(거절이면 drawn이 실패함)
  expect(await ui.drawn()).toMatchObject({ type: 'Box' })
  await ui.unmount()
})

test('오류 · 중단된 줄과 ctrl+o 화면은 원래 줄을 그린다', async ($, on) => {
  standInForEngine(on)
  for (const props of [
    { ...DONE, isErrored: true },
    { ...DONE, isInterrupted: true },
    { ...DONE, isExpanded: true },
  ]) {
    const ui = await $.ui.mount({ ...ROW, props })

    expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
    await ui.unmount()
  }
})

test('/toolrows show 로 다시 보이고 저장한다, hide 로 다시 숨긴다', async ($, on) => {
  standInForEngine(on)
  const stored: unknown[] = []
  on('command.register', () => ({ value: { command: 'toolrows' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', (_: any, e: any) => {
    stored.push(e.value)

    return { value: undefined }
  })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.command.run({ command: 'toolrows', args: 'show', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } })

  const shown = await $.ui.mount({ ...ROW, props: DONE })
  expect((await shown.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await shown.unmount()

  await $.command.run({ command: 'toolrows', args: 'hide', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } })
  const hidden = await $.ui.mount({ ...ROW, props: DONE })
  expect(await hidden.find({ type: 'Text', text: /engine/ })).toBeUndefined()
  await hidden.unmount()

  expect(stored).toEqual([false, true])
})

test('묶음 줄은 호출만 들었을 때만 숨긴다', async ($, on) => {
  standInForEngine(on)
  const GROUP = { plugin: 'hide-tool-rows', surface: 'terminal', component: 'ToolGroup', requestId: 'g1' } as const

  const callsOnly = await $.ui.mount({ ...GROUP, props: { calls: [], isActive: false, isExpanded: false, isCallsOnly: true } })
  expect(await callsOnly.find({ type: 'Text', text: /engine/ })).toBeUndefined()
  await callsOnly.unmount()

  const mixed = await $.ui.mount({ ...GROUP, props: { calls: [], isActive: false, isExpanded: false, isCallsOnly: false } })
  expect((await mixed.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await mixed.unmount()
})

test('권한 확인 창(Ask)은 건드리지 않는다', async ($, on) => {
  standInForEngine(on)
  const ui = await $.ui.mount({
    plugin: 'hide-tool-rows',
    surface: 'terminal',
    component: 'Ask',
    requestId: 'toolu_1',
    props: { tool: 'Bash', input: { command: 'rm x' }, tool_use_id: 'toolu_1' },
  })

  // 이 mod의 훅이 하나도 끼지 않아 엔진이 제 노드를 그대로 그린다
  expect(await ui.drawn()).toMatchObject({ type: 'engine' })
  await ui.unmount()
})
