import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ContactForm from '../ContactForm'
import { I18nProvider } from '../../i18n'

// 共通レンダラー（I18nProvider でラップ）
const renderForm = () =>
  render(
    <I18nProvider>
      <ContactForm />
    </I18nProvider>
  )

// 文字入力のユーティリティ
const changeValue = (el: HTMLElement, value: string) => {
  fireEvent.change(el, { target: { value } as { value: string } })
}

// …以下は前回のテスト本体をそのまま…


describe('ContactForm', () => {
  test('フォームの主要要素がレンダリングされる', () => {
    renderForm()
    expect(screen.getByLabelText('お名前')).toBeInTheDocument()
    expect(screen.getByLabelText('メールアドレス')).toBeInTheDocument()
    expect(screen.getByLabelText('年齢')).toBeInTheDocument()
    expect(screen.getByLabelText('コメント')).toBeInTheDocument()
    // ボタン
    expect(screen.getByRole('button', { name: '送信する' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'リセット' })).toBeInTheDocument()
  })

  test('初期状態で送信ボタンは無効', () => {
    renderForm()
    const submit = screen.getByRole('button', { name: '送信する' }) as HTMLButtonElement
    expect(submit.disabled).toBe(true)
  })

  test('noValidate が付与されている', () => {
    renderForm()
    const form = screen.getByRole('form', { name: 'お問い合わせフォーム' })
    expect(form).toHaveAttribute('novalidate')
  })

  test('入力でバリデーションが効く & 送信可能になる', async () => {
    renderForm()
    const name = screen.getByLabelText('お名前') as HTMLInputElement
    const email = screen.getByLabelText('メールアドレス') as HTMLInputElement
    const age = screen.getByLabelText('年齢') as HTMLInputElement

    changeValue(name, '山田太郎')
    changeValue(email, 'yamada@example.com')
    changeValue(age, '30')

    await waitFor(() => {
      const submit = screen.getByRole('button', { name: '送信する' }) as HTMLButtonElement
      expect(submit.disabled).toBe(false)
    })
  })

  test('コメントの文字数カウンターが更新される', async () => {
    renderForm()
    const textarea = screen.getByLabelText('コメント') as HTMLTextAreaElement
    changeValue(textarea, 'テスト')
    await waitFor(() => {
      expect(screen.getByText(/\/200文字$/)).toHaveTextContent('4/200文字')
    })
  })

  test('リセットで各フィールドが空になる', async () => {
    renderForm()
    const name = screen.getByLabelText('お名前') as HTMLInputElement
    const email = screen.getByLabelText('メールアドレス') as HTMLInputElement
    const age = screen.getByLabelText('年齢') as HTMLInputElement
    const textarea = screen.getByLabelText('コメント') as HTMLTextAreaElement
    const resetBtn = screen.getByRole('button', { name: 'リセット' })

    changeValue(name, '山田太郎')
    changeValue(email, 'yamada@example.com')
    changeValue(age, '30')
    changeValue(textarea, 'テスト')

    fireEvent.click(resetBtn)

    await waitFor(() => {
      expect(name.value).toBe('')
      expect(email.value).toBe('')
      expect(age.value).toBe('')
      expect(textarea.value).toBe('')
    })
  })
})
