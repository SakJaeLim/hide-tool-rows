import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// 숨김 여부. 그리는 훅이 read로 읽고 명령이 update로 바꾸면, 읽은 줄이 다시 그려진다.
// 세션을 넘겨 기억하려고 $.store에도 같은 값을 둔다.
const isHidden = atom({ plugin: 'hide-tool-rows', key: 'isHidden' } as const, true)
const STORE_KEY = 'isHidden'
const STATUS = '실행 줄 숨김 중 · ctrl+o 전체 보기 · /toolrows 로 켜고 끄기'

const SHOW = ['show', 'on', '보이기', '켜기']
const HIDE = ['hide', 'off', '숨기기', '끄기']

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'toolrows',
      description: '도구 실행 줄 숨기기와 보이기를 바꿈 (show 보이기 · hide 숨기기 · 비우면 바꾸기)',
    })
    const saved = await $.store.get(STORE_KEY)
    const hidden = saved !== false
    await update($, isHidden, () => hidden)
    $.ui.status(hidden ? STATUS : undefined)

    return next(e)
  })

  on('command.run', { command: 'toolrows' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    const current = await read($, isHidden)
    const hidden = SHOW.includes(word) ? false : HIDE.includes(word) ? true : !current
    await update($, isHidden, () => hidden)
    await $.store.set(STORE_KEY, hidden)
    $.ui.status(hidden ? STATUS : undefined)

    return {
      text: hidden
        ? '도구 실행 줄을 숨깁니다. 오류 · 중단된 줄, 권한 확인 창, ctrl+o 화면은 그대로 보입니다.'
        : '도구 실행 줄을 다시 보입니다.',
    }
  })

  // 실행 줄 하나. 오류 · 중단된 줄과 ctrl+o(펼친 화면)는 엔진 그대로 둔다.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const row = e.props
    if (row.isExpanded === true || row.isErrored || row.isInterrupted || !(await read($, isHidden))) {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  // 줄 밑에 붙는 결과 덩어리. 오류는 그대로 둔다.
  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    const result = e.props
    if (result.isExpanded === true || result.isErrored || !(await read($, isHidden))) {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  // 읽기 · 검색 묶음 한 줄("Read 3 files ..."). 호출만 든 묶음일 때만 숨기고,
  // 오류 · 중단이나 다른 줄이 섞이면(isCallsOnly가 true가 아니면) 그대로 둔다.
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    const group = e.props
    if (group.isExpanded || group.isCallsOnly !== true || !(await read($, isHidden))) {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)

    return <Box />
  })
}
