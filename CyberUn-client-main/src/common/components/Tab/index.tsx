// src/common/components/Tab.js
import React from 'react';
import classes from './style.module.scss';

interface TabProps {
  tabs: string[];
  activeTab: number;
  setActiveTab: (index: number) => void;
}


export const Tab: React.FC<TabProps> = ({ tabs, activeTab, setActiveTab }) => {
  return (
    <div className={classes['tab-container']}>
      {tabs.map((tab, index) => (
        <button
          key={index}
          className={`${classes['tab-button']} ${activeTab === index ? classes['active'] : ''}`}
          onClick={() => setActiveTab(index)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
};

export default Tab;