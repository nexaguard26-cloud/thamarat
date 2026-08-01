import React from 'react';
import { Card, Row, Col, Statistic, Table, Typography, Space } from 'antd';
import {
  WalletOutlined,
  ProjectOutlined,
  FileTextOutlined,
  DollarOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state: RootState) => state.auth);

  const statsData = [
    {
      title: t('dashboard.totalFunds'),
      value: 1250000,
      suffix: 'USD',
      icon: <WalletOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
      change: 12.5,
    },
    {
      title: t('dashboard.activeProjects'),
      value: 8,
      icon: <ProjectOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    },
    {
      title: t('dashboard.pendingInvoices'),
      value: 15,
      icon: <FileTextOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    },
    {
      title: t('dashboard.monthlyExpenses'),
      value: 185000,
      suffix: 'USD',
      icon: <DollarOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />,
      change: -5.2,
    },
  ];

  const recentTransactions = [
    {
      id: 1,
      date: '2026-08-01',
      description: 'Payment to supplier - Al-Mashreq',
      amount: 15000,
      type: 'expense',
    },
    {
      id: 2,
      date: '2026-08-01',
      description: 'UNDP Fund Transfer',
      amount: 250000,
      type: 'income',
    },
    {
      id: 3,
      date: '2026-07-31',
      description: 'Staff salaries - July',
      amount: 45000,
      type: 'expense',
    },
    {
      id: 4,
      date: '2026-07-30',
      description: 'Equipment purchase',
      amount: 8500,
      type: 'expense',
    },
  ];

  const columns = [
    {
      title: t('gl.date'),
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: t('gl.description'),
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: t('gl.amount'),
      dataIndex: 'amount',
      key: 'amount',
      render: (value: number, record: any) => (
        <Text style={{ color: record.type === 'income' ? '#52c41a' : '#ff4d4f' }}>
          {record.type === 'income' ? '+' : '-'}${value.toLocaleString()}
        </Text>
      ),
    },
  ];

  return (
    <div>
      <Title level={3}>
        {t('dashboard.welcome', { name: user?.first_name_ar || user?.first_name_en || '' })}
      </Title>

      <Row gutter={[16, 16]}>
        {statsData.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
                <div>
                  <Text type="secondary">{stat.title}</Text>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <Statistic
                      value={stat.value}
                      suffix={stat.suffix}
                      valueStyle={{ fontSize: 24 }}
                    />
                    {stat.change && (
                      <Text type={stat.change > 0 ? 'success' : 'danger'}>
                        <RiseOutlined /> {Math.abs(stat.change)}%
                      </Text>
                    )}
                  </div>
                </div>
                {stat.icon}
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card title={t('dashboard.recentTransactions')}>
            <Table
              columns={columns}
              dataSource={recentTransactions}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title={t('dashboard.budgetUtilization')}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {['UNDP Grant', 'UNICEF Project', 'USAID Program'].map((name, i) => (
                <div key={i}>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Text>{name}</Text>
                    <Text type="secondary">{[85, 62, 45][i]}%</Text>
                  </Space>
                  <div
                    style={{
                      height: 8,
                      background: '#f0f0f0',
                      borderRadius: 4,
                      marginTop: 4,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${[85, 62, 45][i]}%`,
                        background: ['#1890ff', '#52c41a', '#faad14'][i],
                        borderRadius: 4,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
