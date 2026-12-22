import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { loginFormSchema } from '../../schemas/formSchemas'
import { authService } from '../../services/authService'
import { isEducator } from '../../lib/roles'

function LoginForm() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    mode: 'onChange',
    defaultValues: {
      username: '',
      password: '',
      rememberMe: false,
    },
  })

  const onSubmit = async data => {
    try {
      await authService.login(data.username, data.password)
      reset()
      const user = authService.getUser()
      if (user?.role === 'URF_ADMIN') navigate('/admin/score-changes')
      else navigate(isEducator(user?.role) ? '/dashboard' : '/')
    } catch (error) {
      console.error('Login error:', error)
      alert(error.message || t('login.form.error') || 'Login failed')
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '20px' }}>
      <h2 className='text-2xl font-bold text-center'>{t('login.title')}</h2>
      <p className='text-muted-foreground text-center text-sm mb-4'>
        {t('login.description')}
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {/* Username Field */}
        <div>
          <label
            htmlFor='username'
            style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}
          >
            Username *
          </label>
          <input
            id='username'
            type='text'
            {...register('username')}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: errors.username
                ? '1px solid #ef4444'
                : '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '16px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
            placeholder='Enter your username'
          />
          {errors.username && (
            <span
              style={{
                color: '#ef4444',
                fontSize: '14px',
                marginTop: '4px',
                display: 'block',
              }}
            >
              {errors.username.message}
            </span>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label
            htmlFor='password'
            style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}
          >
            Password *
          </label>
          <input
            id='password'
            type='password'
            {...register('password')}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: errors.password
                ? '1px solid #ef4444'
                : '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '16px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
            placeholder='Enter your password'
          />
          {errors.password && (
            <span
              style={{
                color: '#ef4444',
                fontSize: '14px',
                marginTop: '4px',
                display: 'block',
              }}
            >
              {errors.password.message}
            </span>
          )}
        </div>

        {/* Remember Me Checkbox */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            id='rememberMe'
            type='checkbox'
            {...register('rememberMe')}
            style={{ width: '16px', height: '16px' }}
          />
          <label
            htmlFor='rememberMe'
            style={{ fontSize: '14px', cursor: 'pointer' }}
          >
            Remember me
          </label>
        </div>

        {/* Submit Button */}
        <button
          type='submit'
          disabled={isSubmitting}
          style={{
            padding: '12px 24px',
            backgroundColor: isSubmitting ? '#9ca3af' : '#1d4ed8',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s',
          }}
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default LoginForm
