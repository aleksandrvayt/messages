import React from 'react';
import { Form, Input, Button, message } from 'antd';
import { useNavigate } from 'react-router-dom';

type FormValues = {
  name: string;
  phone: string;
  message: string;
};

const normalize = (s: string) => s.replace(/[\s()-]/g, '');
const isBelarusPhone = (s: string) => /^(\+375|80)\d{9}$/.test(normalize(s));

export default function MessageForm() {
  const [form] = Form.useForm<FormValues>();
  const navigate = useNavigate();

  const onFinish = async (values: FormValues) => {
    // Дополнительная клиентская проверка номера
    if (!isBelarusPhone(values.phone.trim())) {
      form.setFields([
        {
          name: 'phone',
          errors: ['Телефон должен быть в формате +375XXXXXXXXX или 80XXXXXXXXX'],
        },
      ]);
      return;
    }

    try {
      const hide = message.loading({ content: 'Отправка...', key: 'sending' });
      const res = await fetch('http://localhost:4000/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      hide();

      if (res.ok) {
        message.success({ content: 'Сообщение успешно отправлено', key: 'sending', duration: 3 });
        form.resetFields();
      } else {
        const body = await res.json().catch(() => null);
        if (body?.errors && Array.isArray(body.errors)) {
          // Привязка ошибок сервера к полям формы
          const fields = body.errors.map((err: any) => ({
            name: err.path,
            errors: [err.message],
          }));
          form.setFields(fields);
        } else if (body?.error) {
          message.error(body.error);
        } else {
          message.error('Ошибка отправки');
        }
      }
    } catch (e) {
      message.error('Сетевая ошибка. Проверьте соединение.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 560, padding: 24, borderRadius: 12, boxShadow: '0 6px 20px rgba(0,0,0,0.08)', background: '#fff' }}>
        <h2 style={{ marginBottom: 16 }}>Отправить сообщение</h2>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ name: '', phone: '', message: '' }}
        >
          <Form.Item
            label="Имя"
            name="name"
            rules={[
              { required: true, message: 'Пожалуйста введите имя' },
              { min: 2, message: 'Имя должно содержать минимум 2 символа' },
            ]}
          >
            <Input placeholder="Иван" />
          </Form.Item>

          <Form.Item
            label="Телефон"
            name="phone"
            rules={[{ required: true, message: 'Пожалуйста введите телефон' }]}
          >
            <Input placeholder="+375291234567" />
          </Form.Item>

          <Form.Item
            label="Сообщение"
            name="message"
            rules={[
              { required: true, message: 'Пожалуйста введите сообщение' },
              { min: 2, message: 'Сообщение должно содержать минимум 2 символа' },
            ]}
          >
            <Input.TextArea rows={4} placeholder="Привет!" />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="primary" htmlType="submit">
                Отправить
              </Button>
              <Button onClick={() => navigate('/')}>Назад</Button>
            </div>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
