import React from 'react';
import { Card, Button, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph } = Typography;

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div style={container}>
      <Card style={{ width: '100%', borderRadius: 12, textAlign: 'center' }}>
        <Title level={2} style={{ marginBottom: 8 }}>Добро пожаловать!</Title>
        <Paragraph style={{ marginBottom: 24 }}>
          Это простой сервис для отправки сообщений. Нажмите кнопку «Далее», чтобы перейти к форме.
        </Paragraph>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Button type="primary" onClick={() => navigate('/send')}>
            Далее
          </Button>
          <Button onClick={() => window.location.reload()}>Обновить</Button>
        </div>
      </Card>
    </div>
  );
}

const container: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
};
