// useForm.test.ts

import { renderHook, act } from '@testing-library/react';
import { useForm } from '../useForm'; // あなたのuseFormをインポート
import { describe, it, expect, vi } from 'vitest';

describe('useForm (内部バリデーション版)', () => {
  // テスト用の設定
  const initialValues = {
    name: '',
    email: 'test.com', // 不正なメール
    agreed: false,
  };
  
  const validationRules = {
    name: { required: true, minLength: 2 },
    email: { pattern: /@/ },
    agreed: { required: true },
  };

  const mockOnSubmit = vi.fn();

  // --- handleBlur のテスト ---
  describe('handleBlur', () => {
    it('必須項目が空の状態でblurすると、エラーが設定されるべき', () => {
      const { result } = renderHook(() => useForm({ initialValues, validationRules, onSubmit: mockOnSubmit }));

      // actの中で状態を変更する関数を実行する
      act(() => {
        result.current.handleBlur('name');
      });

      // result.current.errors を確認する
      expect(result.current.errors.name).toBe('このフィールドは必須です。');
    });

    it('文字数が足りない状態でblurすると、エラーが設定されるべき', () => {
        const { result } = renderHook(() => useForm({ 
            initialValues: { ...initialValues, name: 'a' }, // 1文字だけ入力
            validationRules, 
            onSubmit: mockOnSubmit 
        }));
  
        act(() => {
          result.current.handleBlur('name');
        });
  
        expect(result.current.errors.name).toBe('2文字以上で入力してください。');
      });
  });

  // --- handleSubmit のテスト ---
  describe('handleSubmit', () => {
    it('バリデーションエラーがある場合、onSubmitは呼ばれず、errorsが設定されるべき', async () => {
        const { result } = renderHook(() => useForm({ initialValues, validationRules, onSubmit: mockOnSubmit }));

        const mockEvent = { preventDefault: () => {} } as React.FormEvent;

        await act(async () => {
            await result.current.handleSubmit(mockEvent);
        });

        // onSubmitが呼ばれていないことを確認
        expect(mockOnSubmit).not.toHaveBeenCalled();

        // 全てのフィールドのエラーが設定されていることを確認
        expect(result.current.errors.name).toBe('このフィールドは必須です。');
        expect(result.current.errors.email).toBe('入力形式が正しくありません。');
        // agreedのrequiredルールはあなたのコードでは false を許可しているので、ここではエラーにならない
    });

    it('全ての値が正しい場合、onSubmitが呼ばれるべき', async () => {
        const validValues = { name: '山田太郎', email: 'test@example.com', agreed: true };
        const { result } = renderHook(() => useForm({ 
            initialValues: validValues, 
            validationRules, 
            onSubmit: mockOnSubmit 
        }));

        const mockEvent = { preventDefault: () => {} } as React.FormEvent;

        await act(async () => {
            await result.current.handleSubmit(mockEvent);
        });

        // onSubmitが1回だけ、正しい値で呼ばれたことを確認
        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
        expect(mockOnSubmit).toHaveBeenCalledWith(validValues);
        // エラーオブジェクトが空であることを確認
        expect(Object.keys(result.current.errors).length).toBe(0);
    });
  });

  // 他の関数(resetFormなど)のテストも同様に追加できます
});