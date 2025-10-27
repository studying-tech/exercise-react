import type React from 'react'

// 【課題33】RadioOptionインターフェース
type RadioOption = {
	value: string
	label: string
}

// 【課題34】RadioGroupPropsインターフェース
type RadioGroupProps = {
	label: string
	name: string
	value: string
	options: RadioOption[]
	error?: string
	touched?: boolean
	required?: boolean
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
	onBlur: () => void
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
	label,
	name,
	value,
	options,
	error,
	touched,
	required,
	onChange,
	onBlur,
}) => {
	const showError = touched && !!error

	return (
		// 外側ラッパーのクラス名は修正済み
		<div className="input-field">
			{/* 課題35: fieldset */}
			<fieldset
				className="radio-group"
				role="radiogroup"
				aria-invalid={showError}
				aria-describedby={showError ? `${name}-error` : undefined}
			>
				{/* 課題36: legend */}
				<legend className="radio-group__legend">
					{label}
					{/* 必須マークのクラス名は修正済み */}
					{required && <span className="radio-group__required">*</span>}
				</legend>

				{/* CSSの構造に合わせて .radio-group__options でラップする */}
				<div className="radio-group__options">
					{options.map((option, index) => {
						const radioId = `${name}-${index}`

						return (
							<div key={option.value} className="radio-option">
								<input
									type="radio"
									id={radioId}
									name={name}
									value={option.value}
									checked={value === option.value}
									onChange={onChange}
									onBlur={onBlur}
									className="radio-option__input"
								/>
								
								{/* クラス名を CSS 定義の .radio-option__radio に修正済み */}
								<label htmlFor={radioId} className="radio-option__label">
									<span className="radio-option__radio" aria-hidden="true" />
									<span className="radio-option__text">{option.label}</span>
								</label>
							</div>
						)
					})}
				</div>
			</fieldset>

			{showError && (
				// エラーメッセージのクラス名は修正済み
				<span id={`${name}-error`} className="radio-group__error" role="alert">
					{error}
				</span>
			)}
		</div>
	)
}
