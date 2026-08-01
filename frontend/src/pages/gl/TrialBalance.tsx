import React from 'react';
import { Card, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const { Title } = Typography;

const TrialBalance: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useSelector((state: RootState) => state.ui);

  return (
    <div>
      <Title level={3}>{t('menu.trialBalance')}</Title>
      <Card>
        <p>{t('common.noData')}</p>
      </Card>
    </div>
  );
};

export default TrialBalance;
