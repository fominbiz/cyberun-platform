import React, { useState } from 'react';
import classes from './style.module.scss';
import logo from '../../assets/icons/logo-light.svg';
import settings from '../../assets/icons/settings.svg';
import burger from '../../assets/icons/burger.svg';
import mobLogo from '../../assets/icons/logo-tablet-vertical.svg';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../services/AuthContext';

export const LeftBar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogoClick = () => {
    window.location.href = "/main";
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <div className={classes['main-students__left-bar'] + ' ' + classes['header']}>
      <div className={classes['left-bar']}>
        <img
          className={classes['left-bar__icon']}
          src={logo}
          alt=""
          onClick={handleLogoClick}
          style={{ cursor: 'pointer' }}
        />
        <nav className={classes['left-bar__nav']}>
          {user?.role === 'teacher' && (
            <>
              <Link className={classes['left-bar__nav-item']} to="/admin/teachers/profile">Профиль</Link>
              <Link className={classes['left-bar__nav-item']} to="/calendar">Расписание</Link>
              <Link className={classes['left-bar__nav-item']} to="/admin/groups">Мои группы</Link>
              <Link className={classes['left-bar__nav-item']} to="/courses">Курсы</Link>
              {/* <Link className={classes['left-bar__nav-item']} to="/knowledge-base">База знаний</Link> */}
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <Link className={classes['left-bar__nav-item']} to="/admin/groups">Группы</Link>
              <Link className={classes['left-bar__nav-item']} to="/admin/students">Студенты</Link>
              <Link className={classes['left-bar__nav-item']} to="/courses">Курсы</Link>
              <Link className={classes['left-bar__nav-item']} to="/admin/teachers">Учителя</Link>
            </>
          )}
          {(user?.role === 'student' || user?.role === 'parents') && (
            <>
              <Link className={classes['left-bar__nav-item']} to="/admin/students/profile">Профиль</Link>
              <Link className={classes['left-bar__nav-item']} to="/courses">Курсы</Link>
              <Link className={classes['left-bar__nav-item']} to="/calendar">Расписание</Link>
              {/* <Link className={classes['left-bar__nav-item']} to="/achievements">Портфолио</Link> */}
            </>
          )}
        </nav>

        <div className={classes['left-bar__controlling']}>
          {(user?.role === 'student' || user?.role === 'parents') && (
            <>
              <a href="/admin/students/profile/edit">
                <img className={classes['left-bar__settings']} src={settings} alt="" />
              </a>
            </>
          )}
          {user?.role === 'teacher' && (
            <>
              <a href="/admin/teachers/profile/edit">
                <img className={classes['left-bar__settings']} src={settings} alt="" />
              </a>
            </>
          )}
          <a className={classes['left-bar__exit']} onClick={handleLogout}>Выход</a>
        </div>
      </div>

      <div className={classes['header-mob']}>
        <div className={classes['header-mob__nav']}>
          <img src={mobLogo} alt="" className={classes['header-mob__logo']} />
          <img src={burger} alt="" onClick={toggleMenu} style={{ cursor: 'pointer' }} />
        </div>

        <div className={`${classes['header-mob__menu']} ${menuOpen ? classes['header-mob__menu--active'] : ''}`}>
          <img className={classes['header-mob__menu-img']} src={mobLogo} alt="" />
          <ul className={classes['header-mob__menu-items']}>
            {user?.role === 'teacher' && (
              <>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/admin/teachers/profile">Профиль</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/calendar">Расписание</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/admin/groups">Группы</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/courses">Курсы</a>
                </li>
                {/* <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/knowledge-base">База знаний</a>
                </li> */}
              </>
            )}
            {user?.role === 'admin' && (
              <>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/admin/groups">Группы</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/admin/students">Студенты</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/courses">Курсы</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/admin/teachers">Учителя</a>
                </li>
              </>
            )}
            {(user?.role === 'student' || user?.role === 'parents') && (
              <>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/admin/students/profile">Профиль</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/courses">Курсы</a>
                </li>
                <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/calendar">Расписание</a>
                </li>
                {/* <li className={classes['header-mob__menu-item']}>
                  <a className={classes['header-mob__menu-link']} href="/achievements">Портфолио</a>
                </li> */}
              </>
            )}
          </ul>
          <div className={classes['header-mob__controlling']}>
            <a className={classes['header-mob__exit']} onClick={handleLogout}>Выход</a>
          </div>
        </div>
      </div>
    </div>
  );
}
