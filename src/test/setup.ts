// src/test/setup.ts
import * as matchers from '@testing-library/jest-dom/matchers'
import { cleanup } from '@testing-library/react'
import { afterEach, expect, vi } from 'vitest'

// jest-dom の拡張
expect.extend(matchers)

// 各テスト後にクリーンアップ
afterEach(() => cleanup())

// ★ ここがポイント：@testing-library/react の render をモックして、常に I18nProvider で包む
vi.mock('@testing-library/react', async () => {
  const actual = await vi.importActual<typeof import('@testing-library/react')>('@testing-library/react')
  const React = await import('react')
  // src/test/setup.ts から見て 1 つ上が src/ 直下
  const { I18nProvider } = await import('../i18n')

  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(I18nProvider, null, children)

  return {
    ...actual,
    render: (ui: React.ReactElement, options?: any) =>
      actual.render(ui, { wrapper: Wrapper, ...options }),
  }
})
