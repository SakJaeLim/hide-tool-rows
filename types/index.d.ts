export type ToolRowsHidden = boolean

declare module 'claude-code' {
  interface PluginState {
    'hide-tool-rows': { isHidden: ToolRowsHidden }
  }
}
