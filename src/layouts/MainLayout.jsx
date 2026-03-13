import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';

const MainLayout = () => {
  const [globalSearch, setGlobalSearch] = useState('');

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-wrapper">
        <TopHeader search={globalSearch} setSearch={setGlobalSearch} />
        <main className="page-content">
          <Outlet context={{ globalSearch }} />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
