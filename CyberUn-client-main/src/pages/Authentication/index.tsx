import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import logo from '../../common/assets/icons/logo.svg';
import classes from './style.module.scss';
import bg from '../../common/assets/img/login_bg.png';
import { useAuth } from '../../services/AuthContext';

export const Authentication = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [full_name, setFullName] = useState('');
  const [phone_number, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isRegistrationSent, setIsRegistrationSent] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isPasswordSent, setIsPasswordSent] = useState(false);
  const [isRegistration, setIsRegistration] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isEmailFilled = email !== '' && email.includes('@') && email.includes('.');
  const isPasswordsMatch = password === confirmPassword;
  const isFieldsFilledForRegistration = isEmailFilled && password !== '' && full_name !== '' && role !== '' && phone_number !== '' && isPasswordsMatch;
  const isFieldsFilled = isEmailFilled && (password !== '');
  const navigate = useNavigate();
  let isEmailExist = false;

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFieldsFilled) return;
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/login`, {
        email,
        password
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      });
      console.log('Login successful:', response.data);

      const token = response.data.token;
      localStorage.setItem('token', token);
      console.log('Token stored in localStorage:', token);
      login(response.data.user, token);

      switch (response.data.user.role) {
        case 'admin':
          navigate('/admin/groups');
          break;
        case 'student':
        case 'parents':
          navigate('/admin/students/profile');
          break;
        case 'teacher':
          navigate('/main');
          break;
        default:
          navigate('/main');
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error || 'Login failed';
        setErrorMessage(message);
      } else {
        setErrorMessage('An unexpected error occurred');
      }
    }
  };

  const handleRegistration = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFieldsFilledForRegistration || !isPasswordsMatch) return;
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/signup`, {
        email,
        password,
        full_name,
        phone_number,
        role
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        }
      });
      console.log('Registration successful:', response.data);
      const token = response.data.token;
      localStorage.setItem('token', token);
      login(response.data.user, token);
      setIsRegistrationSent(true);

      switch (response.data.user.role) {
        case 'admin':
          navigate('/admin/groups');
          break;
        case 'student':
        case 'parents':
          navigate('/main');
          break;
        case 'teacher':
          navigate('/admin/teachers/profile');
          break;
        default:
          navigate('/main');
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error || 'Registration failed';
        setErrorMessage(message);
      } else {
        setErrorMessage('An unexpected error occurred');
      }
    }
  };

  return (
    <div className={classes['container']}>
      <img src={logo} alt="" className={classes["logo"]} />
      <img src={bg} alt="" className={classes['back']} />

      <div className={classes['animation']}>
        <img src="/animation.gif" alt="Animation" />
      </div>

      <div className={classes['inner']}>
        <div className={classes['form']}>
          {(!isForgotPassword && !isPasswordSent && !isRegistration && !isRegistrationSent) && <>
            <h2 className={classes['form-title']}>Войдите, пожалуйста, в свой профиль</h2>

            <form onSubmit={handleLogin}>
              <label className={classes['input-label']} htmlFor="email">E-mail</label>
              <input
                value={email}
                onChange={el => setEmail(el.target.value)}
                className={classes['input']}
                id="email"
                type="email"
                placeholder='Введите ваш E-mail'
              />
              <label className={classes['input-label']} htmlFor="password">Пароль</label>
              <input
                onChange={el => setPassword(el.target.value)}
                value={password}
                className={`${classes['input']} ${classes['input-last']}`}
                id="password"
                type="password"
                placeholder='Введите ваш пароль'
              />

              <a href="#" className={classes['forgot-password']} onClick={(e) => { e.preventDefault(); setIsForgotPassword(true) }}>Забыли пароль?</a>

              <button className={classes['submit-button'] + (isFieldsFilled ? '' : (' ' + classes['disabled']))}>Войти</button>
              <p className={classes['no-account']}>Нет аккаунта? <a href="#"
                onClick={(e) => { e.preventDefault(); setIsRegistration(true) }}
              >Зарегистрируйтесь</a></p>
            </form>
          </>}

          {isForgotPassword && <>
            <h2 className={classes['form-title']}>Введите ваш E-mail для восстановления пароля</h2>

            <form>
              <label className={classes['input-label']} htmlFor="email">E-mail</label>
              <input
                value={email}
                onChange={el => setEmail(el.target.value)}
                className={classes['input']}
                id="email"
                type="email"
                placeholder='Введите ваш E-mail'
              />

              <button onClick={(e) => { e.preventDefault(); setIsForgotPassword(false) }} className={classes['submit-button']}>Назад</button>
              <button
                onClick={(e) => { e.preventDefault(); setIsForgotPassword(false); setIsPasswordSent(true); }}
                className={classes['submit-button'] + (isEmailFilled ? '' : (' ' + classes['disabled']))}
              >Восстановить пароль</button>
            </form>
          </>}

          {isPasswordSent && <>
            <h2 className={classes['form-title']}>Письмо для восставноления пароля было отправлено вам на почту.</h2>
            <form>
              <button onClick={(e) => { e.preventDefault(); setIsPasswordSent(false) }} className={classes['submit-button']}>Назад</button>
            </form>
          </>}
          {isRegistration && <>
            <h2 className={classes['form-title']}>Регистрация аккаунта</h2>
            <form onSubmit={handleRegistration}>
              <label className={classes['input-label']} htmlFor="role">Ваша роль?</label>
              <select
                className={classes['input']}
                id="role"
                value={role}
                onChange={el => setRole(el.target.value)}
              >
                <option value='student'>Ученик</option>
                <option value='teacher'>Учитель</option>
                <option value='parents'>Родитель</option>
                <option value='admin'>Администратор</option>
              </select>
              <label className={classes['input-label']} htmlFor="name">Как вас зовут?</label>
              <input
                value={full_name}
                onChange={el => setFullName(el.target.value)}
                className={classes['input']}
                id="full_name"
                type="text"
                placeholder='Введите ваше имя'
              />
              <label className={classes['input-label']} htmlFor="email">E-mail</label>
              <input
                value={email}
                onChange={el => setEmail(el.target.value)}
                className={classes['input']}
                style={isEmailExist ? { color: '#F76159' } : {}}
                id="email"
                type="email"
                placeholder='Введите ваш E-mail'
              />
              <label className={classes['input-label']} htmlFor="phone_number">Номер телефона</label>
              <input
                value={phone_number}
                onChange={el => setPhone(el.target.value)}
                className={classes['input']}
                id="phone_number"
                type="tel"
                placeholder='+7...'
              />
              <label className={classes['input-label']} htmlFor="password">Пароль</label>
              <input
                onChange={el => setPassword(el.target.value)}
                value={password}
                className={`${classes['input']} ${classes['input-last']}`}
                style={!isPasswordsMatch ? { color: '#F76159' } : {}}
                id="password"
                type="password"
                placeholder='Введите ваш пароль'
              />
              <label className={classes['input-label']} htmlFor="confirmPassword">Подтвердите пароль</label>
              <input
                onChange={el => setConfirmPassword(el.target.value)}
                value={confirmPassword}
                className={`${classes['input']} ${classes['input-last']}`}
                style={!isPasswordsMatch ? { color: '#F76159' } : {}}
                id="confirmPassword"
                type="password"
                placeholder='Введите ваш пароль'
              />

              <button type="submit" className={`${classes['submit-button']} ${isFieldsFilledForRegistration ? '' : classes['disabled']}`} disabled={!isFieldsFilledForRegistration || !isPasswordsMatch}>Зарегистрироваться</button>
            </form>
            {!isPasswordsMatch && <p className={classes['warning-text']}>Пароли не совпадают. Повторите попытку.</p>}
            {isEmailExist && <p className={classes['warning-text']}>E-mail уже зарегистрован. Восстановите пароль.</p>}
          </>}

          {isRegistrationSent && <>
            <h2 className={classes['form-title']}>Ожидайте письмо с подтверждением после одобрения менеджера действительности информации</h2>
            <button onClick={() => setIsRegistrationSent(false)} className={classes['submit-button']}>Супер!</button>
          </>}
          {errorMessage && <p className={classes['error-message']}>{errorMessage}</p>}
        </div>
      </div>
    </div>
  );
};
