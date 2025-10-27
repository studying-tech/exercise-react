/**
 * React Form Components - InputField Component Tests
 * InputFieldコンポーネントのテスト
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InputField } from '../InputField';
import { useForm } from '../../hooks/useForm'; // 新しいuseFormフック

// --- テスト用のヘルパーコンポーネントを定義 ---
// これにより、実際の利用シーンに近い形でInputFieldをテストできる
const TestFormWrapper = (props: Partial<React.ComponentProps<typeof InputField>>) => {
  const form = useForm({
    // propsで渡されたnameに応じてinitialValuesのキーを動的に設定
    initialValues: { [props.name || 'test']: props.value ?? '' },
    validationRules: {
      [props.name || 'test']: { required: true },
    },
    onSubmit: vi.fn(),
  });

  return (
    <InputField
      label="テストラベル"
      name="test"
      value={form.values[props.name || 'test']}
      error={form.errors[props.name || 'test']}
      touched={form.touched[props.name || 'test']}
      onChange={form.handleChange}
      onBlur={() => form.handleBlur(props.name || 'test')}
      {...props} // テストケースごとのpropsで上書き
    />
  );
};

// --- ここからがテスト本体 ---

describe('InputField', () => {
  // ★ `defaultProps` は不要になったため削除

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('基本レンダリング', () => {
    it('ラベルと入力フィールドが正しくレンダリングされる', () => {
      render(<TestFormWrapper />);
      expect(screen.getByLabelText('テストラベル')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('必須フィールドのマークが表示される', () => {
      render(<TestFormWrapper required />); // ★ propsで渡す
      expect(screen.getByText('*')).toBeInTheDocument();
    });

    it('プレースホルダーが設定される', () => {
      render(<TestFormWrapper placeholder="プレースホルダーテキスト" />);
      expect(screen.getByPlaceholderText('プレースホルダーテキスト')).toBeInTheDocument();
    });

    it('異なる入力タイプが設定される', () => {
      const { rerender } = render(<TestFormWrapper type="email" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');

      rerender(<TestFormWrapper type="password" />);
      // passwordフィールドはgetByLabelTextで取得
      expect(screen.getByLabelText('テストラベル')).toHaveAttribute('type', 'password');

      rerender(<TestFormWrapper type="number" />);
      expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number');
    });

    it('値が正しく表示される', () => {
      render(<TestFormWrapper value="テスト値" />);
      expect(screen.getByDisplayValue('テスト値')).toBeInTheDocument();
    });
  });

  describe('エラー状態', () => {
    it('touchedがfalseの場合はエラーメッセージが表示されない', () => {
      render(<TestFormWrapper value="" />); // valueが空＝エラーの可能性がある状態
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('blur後にエラーメッセージが表示され、aria属性が設定される', async () => {
      const user = userEvent.setup();
      render(<TestFormWrapper value="" />);
      const input = screen.getByRole('textbox');

      await user.click(input);
      await user.tab(); // blurイベントを発火させる

      // ★ useFormと連携してエラーが表示されることを確認
      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent('このフィールドは必須です。');
      expect(input).toHaveClass('input-field__input--error');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('aria-describedby', alert.id);
    });
  });

  describe('無効状態', () => {
    it('無効状態でdisabled属性が設定される', () => {
      render(<TestFormWrapper disabled />);
      expect(screen.getByRole('textbox')).toBeDisabled();
    });
  });

  describe('ユーザーインタラクション', () => {
    it('入力時に値が更新される', async () => {
      const user = userEvent.setup();
      render(<TestFormWrapper />);
      const input = screen.getByRole('textbox');

      await user.type(input, 'テスト');

      // ★ onChangeが呼ばれたかではなく、実際に値が更新されたかでテスト
      expect(input).toHaveValue('テスト');
    });

    it('フォーカス離脱時にバリデーションが実行される', async () => {
      const user = userEvent.setup();
      render(<TestFormWrapper />);
      const input = screen.getByRole('textbox');

      await user.click(input);
      // この時点ではエラーは無い
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();

      await user.tab(); // blurイベント

      // ★ onBlurが呼ばれた結果、エラーが表示されることを確認
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('アクセシビリティ', () => {
    it('ラベルと入力フィールドが正しく関連付けられている', () => {
      render(<TestFormWrapper />);
      const input = screen.getByRole('textbox');
      const label = screen.getByText('テストラベル');

      // InputFieldの実装に合わせてIDを期待する
      expect(input.id).not.toBe('');
      expect(label).toHaveAttribute('for', input.id);
    });

    it('フィールドIDが一意になる', () => {
      render(
        <div>
          <TestFormWrapper name="field1" label="フィールド1" />
          <TestFormWrapper name="field2" label="フィールド2" />
        </div>,
      );

      const input1 = screen.getByLabelText('フィールド1');
      const input2 = screen.getByLabelText('フィールド2');
      expect(input1.id).not.toBe(input2.id);
    });
  });
});