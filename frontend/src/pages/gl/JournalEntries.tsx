import React from 'react';
import { Card, Typography, Table, Button, Space, Input, DatePicker } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const JournalEntries: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useSelector((state: RootState) => state.ui);

  const columns = [
    { title: t('gl.entryNumber'), dataIndex: 'number', key: 'number' },
    { title: t('gl.date'), dataIndex: 'date', key: 'date' },
    { title: t('gl.description'), dataIndex: 'description', key: 'description' },
    { title: t('gl.debit'), dataIndex: 'debit', key: 'debit' },
    { title: t('gl.credit'), dataIndex: 'credit', key: 'credit' },
    { title: t('gl.status'), dataIndex: 'status', key: 'status' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3}>{t('gl.journalEntries')}</Title>
        <Button type="primary" icon={<PlusOutlined />}>
          {t('gl.newEntry')}
        </Button>
      </div>
      <Card>
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder={t('common.search')} prefix={<SearchOutlined />} />
          <RangePicker />
        </Space>
        <Table columns={columns} dataSource={[]} rowKey="id" />
      </Card>
    </div>
  );
};

export default JournalEntries;
