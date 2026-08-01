import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, Button, Dropdown, Avatar, Space, Typography } from 'antd';
import {
  DashboardOutlined,
  BookOutlined,
  WalletOutlined,
  ProjectOutlined,
  ShoppingCartOutlined,
  InboxOutlined,
  TeamOutlined,
  DollarOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  SettingOutlined,
  GlobalOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { toggleSidebar, setLanguage } from '../../store/slices/uiSlice';
import { RootState, AppDispatch } from '../../store';

const { Header, Sider, Content } = AntLayout;
const { Text } = Typography;

const Layout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const { sidebarCollapsed, language } = useSelector((state: RootState) => state.ui);

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: t('menu.dashboard'),
    },
    {
      key: '/gl',
      icon: <BookOutlined />,
      label: t('menu.generalLedger'),
      children: [
        { key: '/gl/entries', label: t('menu.journalEntries') },
        { key: '/gl/accounts', label: t('menu.chartOfAccounts') },
        { key: '/gl/trial-balance', label: t('menu.trialBalance') },
      ],
    },
    {
      key: '/funds',
      icon: <WalletOutlined />,
      label: t('menu.fundAccounting'),
      children: [
        { key: '/funds', label: t('menu.funds') },
        { key: '/funds/donors', label: t('menu.donors') },
      ],
    },
    {
      key: '/budgets',
      icon: <ProjectOutlined />,
      label: t('menu.budgets'),
    },
    {
      key: '/procurement',
      icon: <ShoppingCartOutlined />,
      label: t('menu.procurement'),
    },
    {
      key: '/inventory',
      icon: <InboxOutlined />,
      label: t('menu.inventory'),
    },
    {
      key: '/hr',
      icon: <TeamOutlined />,
      label: t('menu.hr'),
      children: [
        { key: '/hr/employees', label: t('menu.employees') },
      ],
    },
    {
      key: '/payroll',
      icon: <DollarOutlined />,
      label: t('menu.payroll'),
    },
    {
      key: '/assets',
      icon: <AppstoreOutlined />,
      label: t('menu.assets'),
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: t('menu.reports'),
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: t('menu.settings'),
    },
  ];

  const handleMenuClick = (key: string) => {
    navigate(key);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: user?.first_name_ar || user?.first_name_en || 'User',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('auth.logout'),
      onClick: handleLogout,
    },
  ];

  const languageMenuItems = [
    {
      key: 'ar',
      label: 'العربية',
      onClick: () => {
        dispatch(setLanguage('ar'));
        i18n.changeLanguage('ar');
      },
    },
    {
      key: 'en',
      label: 'English',
      onClick: () => {
        dispatch(setLanguage('en'));
        i18n.changeLanguage('en');
      },
    },
  ];

  const getSelectedKeys = () => {
    const path = location.pathname;
    const key = menuItems.find(
      (item) => item.key === path || (item.children && item.children.some((c) => c.key === path))
    );
    return key ? [key.key] : [];
  };

  const getOpenKeys = () => {
    const path = location.pathname;
    return menuItems
      .filter((item) => item.children?.some((c) => c.key === path))
      .map((item) => item.key);
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        width={260}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          right: sidebarCollapsed ? -120 : 0,
          left: sidebarCollapsed ? 0 : undefined,
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            padding: sidebarCollapsed ? 0 : '0 20px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <Text strong style={{ color: '#fff', fontSize: 18 }}>
            {t('app.name')}
          </Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          onClick={({ key }) => handleMenuClick(key)}
          style={{ borderInlineEnd: 'none' }}
        />
      </Sider>

      <AntLayout style={{ marginRight: sidebarCollapsed ? 80 : 260, transition: 'margin-right 0.2s' }}>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            position: 'sticky',
            top: 0,
            zIndex: 1,
          }}
        >
          <Button
            type="text"
            icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => dispatch(toggleSidebar())}
          />

          <Space size="large">
            <Dropdown menu={{ items: languageMenuItems }} placement="bottomRight">
              <Button type="text" icon={<GlobalOutlined />}>
                {language === 'ar' ? 'العربية' : 'English'}
              </Button>
            </Dropdown>

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar style={{ backgroundColor: '#1890ff', cursor: 'pointer' }}>
                {user?.first_name_ar?.[0] || user?.first_name_en?.[0] || 'U'}
              </Avatar>
            </Dropdown>
          </Space>
        </Header>

        <Content
          style={{
            margin: 24,
            minHeight: 'calc(100vh - 112px)',
          }}
        >
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
